"use client";

/**
 * DLHomeView — the Deep Learning programme landing page: hero with live
 * stats, continue card, the part curriculum map with per-part progress,
 * and how-it-works. Parts that have not shipped yet are shown as locked
 * roadmap entries — honest, never fake.
 */
import {
  ArrowRight,
  Award,
  BookOpen,
  BookText,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dumbbell,
  FlaskConical,
  GraduationCap,
  Hammer,
  Lock,
  MonitorPlay,
  Network,
  RotateCcw,
  Sigma,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DLCourse } from "@/lib/dlcourse/types";
import {
  allDLLessons,
  countApiDocs,
  countDLAssessmentQuestions,
  countDLExercises,
  countDLQuizzes,
  countDLLessons,
  countNnViz,
  countMathBlocks,
  totalDLMinutes,
} from "@/lib/dlcourse/types";
import { useDLProgress } from "@/lib/dlcourse/progress";
import { DLHeroViz } from "@/components/viz/hero-visuals";

function Stat({ icon: Icon, value, label }: { icon: typeof Network; value: string | number; label: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-hue-dl">
        <Icon className="h-4 w-4" />
        <span className="text-2xl font-bold tabular-nums text-foreground">{value}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/** The full eight-part plan — shipped parts render live, future parts as roadmap. */
const ROADMAP: Array<{ letter: string; title: string; tagline: string; subject: string }> = [
  { letter: "A", title: "The Artificial Neuron: Forward Passes by Hand", tagline: "Weighted sums, the activation that breaks linearity, losses", subject: "neural-networks" },
  { letter: "B", title: "Backpropagation: The Chain Rule at Scale", tagline: "Gradients flowing backwards through every layer", subject: "backpropagation" },
  { letter: "C", title: "Optimization: Training Deep Networks Honestly", tagline: "SGD, momentum, Adam, initialization, regularization", subject: "deep-learning-optimization" },
  { letter: "D", title: "PyTorch: The Professional's Tool", tagline: "Tensors, autograd, nn.Module, the training loop", subject: "pytorch" },
  { letter: "E", title: "Computer Vision: Convolutional Networks", tagline: "Kernels, pooling, CNNs — the image architecture", subject: "computer-vision" },
  { letter: "F", title: "NLP: Turning Text into Numbers", tagline: "Tokenization, embeddings, recurrence", subject: "nlp" },
  { letter: "G", title: "Transformers: Attention and Transfer Learning", tagline: "Self-attention, the block, the pretrained era", subject: "transformers" },
  { letter: "H", title: "Deployment: Shipping Neural Networks", tagline: "Serving, monitoring, the end-of-course exam", subject: "model-deployment" },
];

export function DLHomeView({ course, navigate }: { course: DLCourse; navigate: (hash: string) => void }) {
  const lessonsDone = useDLProgress((s) => s.lessonsDone);
  const assessments = useDLProgress((s) => s.assessments);
  const exercisesPassed = useDLProgress((s) => s.exercisesPassed);
  const projectsDone = useDLProgress((s) => s.projectsDone);
  const resetAll = useDLProgress((s) => s.resetAll);

  const lessonCount = countDLLessons(course);
  const doneCount = allDLLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const minutes = totalDLMinutes(course);
  const overall = lessonCount > 0 ? Math.round((doneCount / lessonCount) * 100) : 0;
  const nextLesson =
    allDLLessons(course).find((l) => !lessonsDone[l.lesson.slug]) ?? allDLLessons(course)[0];
  const shipped = new Map(course.parts.map((p) => [p.letter, p]));

  return (
    <div className="space-y-10">
      {/* hero */}
      <section className="space-y-5">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex items-start gap-3">
            <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-hue-dl text-primary-foreground">
              <Brain className="h-6 w-6" />
            </span>
            <div className="space-y-2">
              <p className="eyebrow text-hue-dl">
                University-quality · every output machine-verified · every network built from NumPy up
              </p>
              <h1 className="t-display text-ink">{course.title}</h1>
              <p className="max-w-3xl text-[15px] leading-7 text-muted-foreground">{course.description}</p>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <DLHeroViz className="w-full" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(nextLesson ? `#/dl/lesson/${nextLesson.lesson.slug}` : "#/dl/lesson/dl-01")}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-e1 transition-all duration-150 hover:bg-primary-hover hover:shadow-e2"
          >
            <Sparkles className="h-4 w-4" />
            {doneCount === 0 ? "Start with lesson one" : `Continue: ${nextLesson?.lesson.slug.toUpperCase()}`}
          </button>
          <button
            type="button"
            onClick={() => navigate("#/dl/playground")}
            className="inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/50"
          >
            <Terminal className="h-4 w-4" />
            Deep Learning playground
          </button>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirm("Reset all Deep Learning programme progress in this browser?")) resetAll();
              }}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset progress
            </button>
          )}
        </div>
      </section>

      {/* progress + stats */}
      <section className="space-y-4">
        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">Your progress</p>
            <p className="text-sm text-muted-foreground">
              {doneCount}/{lessonCount} lessons · {overall}%
            </p>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${overall}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {course.parts.length}/{ROADMAP.length} parts shipped ·{" "}
            {Object.keys(assessments).length} assessments taken ·{" "}
            {Object.keys(exercisesPassed).length} exercises passed ·{" "}
            {Object.keys(projectsDone).length}/{course.parts.length} projects done
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={BookOpen} value={lessonCount} label="lessons (shipped so far)" />
          <Stat icon={Dumbbell} value={countDLExercises(course)} label="auto-graded exercises" />
          <Stat icon={BookText} value={countApiDocs(course)} label="API reference cards" />
          <Stat icon={MonitorPlay} value={countNnViz(course)} label="interactive neural demos" />
          <Stat icon={Sigma} value={countMathBlocks(course)} label="mathematics walkthroughs" />
          <Stat icon={ClipboardCheck} value={countDLAssessmentQuestions(course)} label="assessment questions" />
          <Stat icon={FlaskConical} value={countDLQuizzes(course)} label="knowledge-check questions" />
          <Stat icon={Clock} value={`~${Math.round(minutes / 60)}`} label="hours of learning" />
        </div>
      </section>

      {/* curriculum */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="t-section text-ink">The eight parts</h2>
          <p className="text-xs text-muted-foreground">from one neuron to shipped models — parts land as they are authored, never before</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {ROADMAP.map((entry) => {
            const part = shipped.get(entry.letter);
            if (part) {
              const done = part.lessons.filter((l) => lessonsDone[l.slug]).length;
              const pct = part.lessons.length > 0 ? Math.round((done / part.lessons.length) * 100) : 0;
              const assessmentPassed = assessments[part.letter] && assessments[part.letter].score / assessments[part.letter].total >= 0.8;
              return (
                <button
                  key={entry.letter}
                  type="button"
                  onClick={() => navigate(`#/dl/part/${part.letter}`)}
                  className={cn(
                    "group rounded-xl border border-border-subtle bg-surface p-5 text-left shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-e2",
                    pct === 100 && "border-hue-dl/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow text-hue-dl">Part {part.letter}</p>
                      <h3 className="t-item mt-1 text-ink group-hover:underline">{part.title}</h3>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {pct === 100 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-success-border bg-success-bg px-2 py-0.5 text-[11px] font-bold text-success-text">
                          <CheckCircle2 className="h-3 w-3" /> done
                        </span>
                      )}
                      {assessmentPassed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                          <Award className="h-3 w-3" /> assessment ≥80%
                        </span>
                      )}
                      {projectsDone[part.letter] && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                          <Hammer className="h-3 w-3" /> project done
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{part.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> {part.lessons.length} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Dumbbell className="h-3.5 w-3.5" /> {part.exercises.length} exercises
                    </span>
                    <span className="tabular ml-auto font-semibold text-ink">{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            }
            return (
              <div
                key={entry.letter}
                className="rounded-xl border border-dashed border-border-subtle bg-surface-subtle/40 p-5 opacity-80"
                aria-label={`Part ${entry.letter} — not yet shipped`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow text-ink-3">Part {entry.letter}</p>
                    <h3 className="t-item mt-1 text-ink-3">{entry.title}</h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-muted/40 px-2 py-0.5 text-[11px] font-bold text-ink-3">
                    <Lock className="h-3 w-3" /> next
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{entry.tagline}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  Ships as part of the authoring sequence — this programme is built in public, part by part, and nothing
                  is listed before it is real.
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* how it works */}
      <section className="rounded-2xl border bg-card p-6">
        <h2 className="t-section text-ink">How this programme teaches</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <Network className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/85">
              <span className="font-semibold">Never "just call the framework."</span> Every architecture is motivated by
              the problem it solves, built from NumPy primitives you can trace by hand, and only then shown in
              PyTorch — you will know what the framework is DOING.
            </p>
          </div>
          <div className="flex gap-3">
            <MonitorPlay className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/85">
              <span className="font-semibold">Interactive neural demos.</span> Forward-pass tracers you can edit,
              activation + derivative explorers, gradient-descent steppers with momentum — all running instantly in
              your browser.
            </p>
          </div>
          <div className="flex gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/85">
              <span className="font-semibold">Every number is real.</span> Every claimed output in every lesson was
              produced by actually running the code on the pinned NumPy 2.0.2 build your browser runs (PyTorch examples
              on a real pinned torch build) — machine-verified, never hand-typed.
            </p>
          </div>
          <div className="flex gap-3">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/85">
              <span className="font-semibold">The honest split.</span> Parts A–C (neurons, backprop, optimization) run
              entirely in your browser on NumPy. PyTorch arrives in Part D with natively-verified examples — because
              PyTorch does not run in WebAssembly, and pretending otherwise would be a lie.
            </p>
          </div>
        </div>
        <p className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
          <ArrowRight className="h-3.5 w-3.5" />
          Prerequisites: the Machine Learning course (or equivalent) — loss functions, gradient descent, train/test
          discipline — plus NumPy array comfort. Linear algebra and calculus are refreshed inline, never assumed cold.
        </p>
      </section>
    </div>
  );
}
