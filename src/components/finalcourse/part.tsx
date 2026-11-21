"use client";

/**
 * FinalPartView — one module of any final-course-engine course, with four
 * tabs: Lessons (the reading path), Exercises (tiered practice),
 * Checkpoint (the module assessment, 80% to pass), and Project (the
 * module's guided build).
 *
 * Exercises come in two honest shapes:
 *  - with expectedOutput: an embedded Python playground with a Check
 *    button that runs the learner's code in the browser and compares
 *    output (auto-graded);
 *  - without: work done in the learner's own environment (their notebook,
 *    their editor) with a worked solution to compare against and a manual
 *    "I solved this" check.
 */
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Dumbbell,
  FolderKanban,
  Hammer,
  Lightbulb,
  Rocket,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Course, Difficulty, Exercise, Part } from "@/lib/course/types";
import { CopyButton } from "@/components/textbook/chrome";
import { InlineText } from "@/components/course/blocks";
import { PythonPlayground } from "@/components/playground/PythonPlayground";
import type { CourseDesign } from "./design";
import { FinalAssessmentPanel } from "./quiz";

const TIER_META: Record<Difficulty, { label: string; className: string }> = {
  beginner: { label: "Beginner", className: "bg-success-bg text-success-text" },
  intermediate: { label: "Intermediate", className: "bg-warning-bg text-warning-text" },
  advanced: { label: "Advanced", className: "bg-danger-bg text-danger-text" },
};

/** Mono panel for showing starter code, solutions and transcripts. */
function CodePanel({ code, label, design }: { code: string; label?: string; design: CourseDesign }) {
  return (
    <div className="overflow-hidden rounded-xl border border-editor-border bg-editor-bg shadow-e1">
      <div className="flex items-center gap-2 border-b border-editor-border bg-editor-chrome px-3 py-1">
        <span className="flex gap-1" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-editor-err/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-editor-warn/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-editor-ok/80" />
        </span>
        <span className="truncate font-mono text-[11px] uppercase tracking-wide text-editor-ink/60">
          {label ?? design.codePanelLabel}
        </span>
        <CopyButton text={code} className="ml-auto text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
      </div>
      <pre
        className="dv-scroll-region overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-editor-ink"
        tabIndex={0}
        role="region"
        aria-label={`${label ?? design.codePanelLabel} — scrollable`}
      >
        {code.trimEnd()}
      </pre>
    </div>
  );
}

function ExerciseCard({ exercise, design }: { exercise: Exercise; design: CourseDesign }) {
  const passed = design.useProgress((s) => !!s.exercisesPassed[exercise.id]);
  const markPassed = design.useProgress((s) => s.markExercisePassed);
  const [showSolution, setShowSolution] = useState(false);
  const tier = TIER_META[exercise.tier];
  const autoGraded = exercise.expectedOutput !== undefined;

  return (
    <div className="rounded-xl border bg-card p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold text-muted-foreground">{exercise.id.toUpperCase()}</span>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", tier.className)}>{tier.label}</span>
        {passed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-semibold text-success-text">
            <CheckCircle2 className="h-3 w-3" /> solved
          </span>
        )}
      </div>

      <h3 className="mb-2 text-lg font-bold text-foreground">{exercise.title}</h3>
      <p className="mb-3 text-sm leading-relaxed text-foreground/90">
        <InlineText text={exercise.prompt} />
      </p>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {exercise.concepts.map((c) => (
          <span key={c} className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            {c}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {!autoGraded && <div className="rounded-lg bg-muted/40 px-3.5 py-2.5 text-sm leading-relaxed text-muted-foreground">{design.exerciseNote}</div>}

        {autoGraded ? (
          <PythonPlayground
            initialCode={exercise.starter ?? "# Write your solution here\n"}
            expectedOutput={exercise.expectedOutput}
            editorHeight="h-44"
            onResult={(r) => {
              if (r.checked?.passed) markPassed(exercise.id);
            }}
          />
        ) : (
          exercise.starter !== undefined && <CodePanel code={exercise.starter} design={design} label="Starter — practice here" />
        )}

        {exercise.hint && (
          <details className="rounded-lg border bg-muted/30 px-4 py-2.5">
            <summary className="cursor-pointer text-sm font-medium text-muted-foreground">Need a hint?</summary>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              <InlineText text={exercise.hint} />
            </p>
          </details>
        )}

        {exercise.solution !== undefined && (
          <div>
            <button
              type="button"
              onClick={() => setShowSolution(!showSolution)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline"
            >
              {showSolution ? "Hide the worked solution" : "Show the worked solution (try it yourself first)"}
            </button>
            {showSolution && (
              <div className="mt-2 dv-fade-up">
                <CodePanel code={exercise.solution} design={design} label="Worked solution" />
              </div>
            )}
          </div>
        )}

        {!autoGraded && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Grading is yours: do the work, compare with the solution, and mark it honestly.
            </p>
            <button
              type="button"
              onClick={() => markPassed(exercise.id)}
              aria-pressed={passed}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                passed
                  ? "bg-success-bg text-success-text"
                  : "border border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {passed ? "Solved" : "I solved this"}
            </button>
          </div>
        )}
        {autoGraded && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            The Check button runs your code and compares output — solve it there and it marks itself.
          </p>
        )}
      </div>
    </div>
  );
}

function ProjectPanel({ part, design }: { part: Part; design: CourseDesign }) {
  const project = part.project;
  const done = design.useProgress((s) => !!s.projectsDone[part.letter]);
  const markProject = design.useProgress((s) => s.markProject);

  return (
    <div className="space-y-6 dv-fade-up">
      <div className="rounded-xl border border-success-border bg-success-bg/50 p-5 sm:p-6">
        <div className="mb-2 flex items-center gap-2">
          <Rocket className="h-5 w-5 text-success-text" />
          <h3 className="text-lg font-bold text-foreground">{project.title}</h3>
        </div>
        <p className="text-[15px] leading-7 text-foreground/90">
          <InlineText text={project.brief} />
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5" aria-label="Project requirements">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <ClipboardCheck className="h-4 w-4" />
            Requirements
          </h4>
          <ul className="space-y-2">
            {project.requirements.map((r, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                  {i + 1}
                </span>
                <InlineText text={r} />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-5" aria-label="Guided steps">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <Hammer className="h-4 w-4" />
            Build it step by step
          </h4>
          <ol className="space-y-2.5">
            {project.steps.map((s, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-bg text-[11px] font-bold text-success-text">
                  {i + 1}
                </span>
                <InlineText text={s} />
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="space-y-3" aria-label="Starter code">
        <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <Code2 className="h-4 w-4" />
          Starter — the skeleton to build on
        </h4>
        <CodePanel code={project.starter} design={design} label="Starter code" />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.concepts.map((c) => (
            <span key={c} className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              {c}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => markProject(part.letter, !done)}
          className={cn(
            "ml-auto inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold dv-lift hover:-translate-y-0.5",
            done
              ? "border border-success-border bg-success-bg text-success-text"
              : "bg-success-solid text-white hover:bg-success-solid"
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          {done ? "Project marked done — undo" : "I finished this project"}
        </button>
      </div>

      {project.extension && (
        <aside className="rounded-lg border border-violet-200 bg-violet-50/60 px-4 py-3.5 dark:border-violet-900/60 dark:bg-violet-950/30">
          <p className="flex gap-3 text-sm leading-relaxed text-foreground/85">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
            <span>
              <span className="font-semibold text-foreground">Level up: </span>
              <InlineText text={project.extension} />
            </span>
          </p>
        </aside>
      )}
    </div>
  );
}

export function FinalPartView({
  course,
  part,
  design,
  navigate,
}: {
  course: Course;
  part: Part;
  design: CourseDesign;
  navigate: (hash: string) => void;
}) {
  const [tab, setTab] = useState<"lessons" | "exercises" | "checkpoint" | "project">("lessons");
  const lessonsDone = design.useProgress((s) => s.lessonsDone);
  const assessmentState = design.useProgress((s) => s.assessments[part.letter]);
  const base = `#/${design.routeKey}`;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [part.letter]);

  const doneCount = part.lessons.filter((l) => lessonsDone[l.slug]).length;
  const totalMinutes = part.lessons.reduce((sum, l) => sum + l.minutes, 0);
  const firstUndone = part.lessons.find((l) => !lessonsDone[l.slug]) ?? part.lessons[0];

  const tabs = [
    { id: "lessons" as const, label: "Lessons", icon: BookOpen, count: part.lessons.length },
    { id: "exercises" as const, label: "Exercises", icon: Dumbbell, count: part.exercises.length },
    { id: "checkpoint" as const, label: "Checkpoint", icon: ClipboardCheck, count: part.assessment.length },
    { id: "project" as const, label: "Project", icon: FolderKanban, count: undefined },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <nav className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground" aria-label="Breadcrumb">
          <button onClick={() => navigate(base)} className="hover:text-foreground hover:underline">
            {design.breadcrumbName}
          </button>
          <span aria-hidden>/</span>
          <span className="text-foreground">Module {part.letter}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("flex h-12 w-12 items-center justify-center rounded-xl text-xl font-black text-white", design.hueSolidClass)}>
            {part.letter}
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{part.title}</h1>
            <p className="text-sm text-muted-foreground">{part.tagline}</p>
          </div>
        </div>

        <p className="text-[15px] leading-7 text-foreground/90">
          <InlineText text={part.description} />
        </p>

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" />
            {part.lessons.length} lessons
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Dumbbell className="h-4 w-4" />
            {part.exercises.length} exercises
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />~{totalMinutes} min
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            {doneCount}/{part.lessons.length} lessons done
          </span>
          {assessmentState && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
              Checkpoint: {assessmentState.score}/{assessmentState.total}
            </span>
          )}
        </div>

        {tab === "lessons" && (
          <button
            type="button"
            onClick={() => navigate(`#/${design.routeKey}/lesson/${firstUndone.slug}`)}
            className="inline-flex items-center gap-2 rounded-lg bg-success-solid px-5 py-2.5 text-sm font-semibold text-white hover:bg-success-solid dv-lift hover:-translate-y-0.5"
          >
            {doneCount === 0 ? `Start Module ${part.letter}` : "Continue"}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </header>

      <div className="flex flex-wrap gap-1 rounded-xl border bg-muted/40 p-1" role="tablist" aria-label="Module content">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              tab === t.id ? "bg-background text-foreground shadow-e1" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-full bg-muted px-1.5 text-[11px] font-semibold">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "lessons" && (
        <ol className="space-y-2.5 dv-fade-up">
          {part.lessons.map((lesson, i) => {
            const isDone = !!lessonsDone[lesson.slug];
            return (
              <li key={lesson.slug}>
                <button
                  type="button"
                  onClick={() => navigate(`#/${design.routeKey}/lesson/${lesson.slug}`)}
                  className="group flex w-full items-start gap-4 rounded-xl border bg-card p-4 text-left dv-lift hover:-translate-y-0.5 hover:border-success-text hover:bg-muted/30 sm:p-5"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                      isDone
                        ? "bg-success-solid text-white"
                        : "bg-muted text-muted-foreground group-hover:bg-success-bg group-hover:text-success-text"
                    )}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="mb-0.5 flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold text-foreground group-hover:text-success-text">
                        {lesson.title}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">{lesson.slug}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {lesson.minutes} min
                      </span>
                    </span>
                    <span className="block text-sm leading-relaxed text-muted-foreground">{lesson.summary}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                        {lesson.kind === "coding" ? "code lesson" : "concept lesson"}
                      </span>
                      {lesson.quiz.length > 0 && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                          {lesson.quiz.length} quiz questions
                        </span>
                      )}
                      {lesson.blocks.some((b) => b.kind === "code" || b.kind === "tryIt") && (
                        <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", design.hueTextClass, "bg-muted")}>
                          code with verified output
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {tab === "exercises" && (
        <div className="space-y-5 dv-fade-up">
          <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">How to practice: </span>
            attempt each exercise yourself before opening hints or solutions — the struggle IS the learning. Exercises
            with a Check button grade themselves in the browser; the rest you grade honestly against the worked
            solution.
          </p>
          {(["beginner", "intermediate", "advanced"] as const).map((tier) => {
            const exs = part.exercises.filter((e) => e.tier === tier);
            if (exs.length === 0) return null;
            return (
              <section key={tier} className="space-y-4" aria-label={`${TIER_META[tier].label} exercises`}>
                <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                  <Lightbulb className="h-4 w-4" />
                  {TIER_META[tier].label} exercises ({exs.length})
                </h3>
                <div className="space-y-5">
                  {exs.map((ex) => (
                    <ExerciseCard key={ex.id} exercise={ex} design={design} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === "checkpoint" && <FinalAssessmentPanel partLetter={part.letter} questions={part.assessment} design={design} />}

      {tab === "project" && <ProjectPanel part={part} design={design} />}
    </div>
  );
}
