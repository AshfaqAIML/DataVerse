"use client";

/**
 * FinalHomeView — the course landing page for any final-course-engine
 * course: hero with live stats, the continue card, the module curriculum
 * map with progress, the final-exam card, and how-it-works.
 */
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Dumbbell,
  GraduationCap,
  Hammer,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FinalCourse } from "@/lib/finalcourse/types";
import { allLessons, countAssessmentQuestions, countExercises, totalMinutes } from "@/lib/course/types";
import { Reveal } from "@/components/academy/motion";
import type { CourseDesign } from "./design";

export function FinalHomeView({
  course,
  design,
  navigate,
}: {
  course: FinalCourse;
  design: CourseDesign;
  navigate: (hash: string) => void;
}) {
  const lessonsDone = design.useProgress((s) => s.lessonsDone);
  const assessments = design.useProgress((s) => s.assessments);
  const exercisesPassed = design.useProgress((s) => s.exercisesPassed);
  const projectsDone = design.useProgress((s) => s.projectsDone);
  const finalExam = design.useProgress((s) => s.finalExam);
  const resetAll = design.useProgress((s) => s.resetAll);
  const SubjectIcon = design.subjectIcon;

  const lessonCount = allLessons(course).length;
  const doneCount = allLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const minutes = totalMinutes(course);
  const overall = lessonCount > 0 ? Math.round((doneCount / lessonCount) * 100) : 0;

  const flat = allLessons(course);
  const nextLesson = flat.find((l) => !lessonsDone[l.lesson.slug]);
  const checkpointsDone = course.parts.filter((p) => assessments[p.letter]).length;
  const examPassMark = Math.ceil((course.finalExam.questions.length * course.finalExam.passMark) / 100);

  const stats = [
    { icon: BookOpen, label: "lessons", value: lessonCount },
    { icon: Dumbbell, label: "exercises", value: countExercises(course) },
    { icon: ClipboardCheck, label: "checkpoint + exam questions", value: countAssessmentQuestions(course) + course.finalExam.questions.length },
    { icon: Code2, label: design.stat4Label, value: allLessons(course).reduce((n, l) => n + l.lesson.blocks.filter((b) => b.kind === "code").length, 0) },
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
          {design.heroBadge}
        </div>

        <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl">
          {course.title.split(":")[0]}: <span className="dv-gradient-text">{course.title.split(":").slice(1).join(":").trim() || course.subtitle}</span>
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{design.heroText}</p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(nextLesson ? `#/${design.routeKey}/lesson/${nextLesson.lesson.slug}` : `#/${design.routeKey}/lesson/${flat[0]?.lesson.slug ?? "a-01"}`)}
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
            href={design.subjectHref}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
          >
            <SubjectIcon className="h-4 w-4" />
            {design.subjectLabel}
          </a>
        </div>
          </div>
          {design.heroVisual ? (
            <div className="mx-auto w-full max-w-md lg:max-w-none">{design.heroVisual}</div>
          ) : null}
        </div>

        {/* progress + stats */}
        <div className="rounded-xl border bg-card p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">Your progress</p>
            <p className="text-sm text-muted-foreground">
              {doneCount}/{lessonCount} lessons · {overall}% · {Object.keys(exercisesPassed).length} exercises solved
            </p>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all dv-meter", design.hueSolidClass)}
              style={{ width: `${Math.max(overall, 2)}%` }}
            />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-muted/40 p-3 text-center">
                <s.icon className={cn("mx-auto mb-1.5 h-4 w-4", design.hueTextClass)} />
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
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{design.curriculumHeading}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{design.curriculumSub}</p>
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
                onClick={() => navigate(`#/${design.routeKey}/part/${part.letter}`)}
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
                    {assessment ? `checkpoint ${assessment.score}/${assessment.total}` : `${part.assessment.length}-question checkpoint`}
                  </span>
                  {projectsDone[part.letter] && (
                    <span className="inline-flex items-center gap-1 text-success-text">
                      <Hammer className="h-3.5 w-3.5" /> project done
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full dv-meter", design.hueSolidClass)} style={{ width: `${Math.max(pct, 2)}%` }} />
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

      {/* final exam */}
      <Reveal as="section" className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">The end-of-subject assessment</h2>
        <div className="rounded-xl border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <h3 className="font-bold text-foreground">{course.finalExam.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{design.examText}</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              {finalExam && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                    finalExam.score >= examPassMark
                      ? "bg-success-bg text-success-text"
                      : "bg-warning-bg text-warning-text"
                  )}
                >
                  <Award className="h-3.5 w-3.5" />
                  {finalExam.score}/{finalExam.total}
                  {finalExam.score >= examPassMark ? " — passed" : " — retake when ready"}
                </span>
              )}
              <button
                type="button"
                onClick={() => navigate(`#/${design.routeKey}/exam`)}
                className={cn("inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white dv-lift hover:-translate-y-0.5", design.hueSolidClass)}
              >
                <ClipboardCheck className="h-4 w-4" />
                {finalExam ? "Retake the final exam" : checkpointsDone === course.parts.length ? "Take the final exam" : "Preview the final exam"}
              </button>
              {checkpointsDone < course.parts.length && (
                <p className="text-xs text-muted-foreground">
                  Tip: finish every module checkpoint first — the exam covers everything they teach.
                </p>
              )}
            </div>
          </div>
        </div>
      </Reveal>

      {/* how it works */}
      <Reveal as="section" className="space-y-5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">How this course teaches</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {design.features.map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-5">
              <f.icon className={cn("mb-3 h-5 w-5", design.hueTextClass)} />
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
              if (confirm(design.resetMessage)) resetAll();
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
