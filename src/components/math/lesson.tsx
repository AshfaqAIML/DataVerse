"use client";

/**
 * MathLessonView — the reading experience for one mathematics lesson.
 *
 * The lesson's ten pedagogical steps render as ten clearly signposted
 * sections, always in the same order, so a math-anxious learner always
 * knows what comes next:
 *
 *   The everyday picture → In plain words → The words mathematicians use →
 *   See it → Where the formula comes from → Worked examples →
 *   Do it in Python → Where machine learning uses it → Practice →
 *   Check yourself
 */
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Cpu,
  FlaskConical,
  GraduationCap,
  Home,
  Lightbulb,
  ListChecks,
  PenLine,
  Sigma,
  Wrench,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MathCourse, MathLesson, Visual } from "@/lib/mathcourse/types";
import { allMathLessons, neighborMathLesson } from "@/lib/mathcourse/types";
import { lessonReady } from "@/lib/mathcourse/diagnostic";
import { useMathProgress } from "@/lib/mathcourse/progress";
import { InlineText } from "@/components/course/blocks";
import { PythonPlayground } from "@/components/playground/PythonPlayground";
import { LabHost } from "./LabHost";
import { FunctionGraph } from "./FunctionGraph";
import { MathQuizCard } from "./quiz";

function StepTitle({ n, icon: Icon, children }: { n: number; icon: typeof Lightbulb; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 border-t pt-8 text-lg font-bold tracking-tight text-foreground">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">{n}</span>
      <Icon className="h-5 w-5 text-violet-600 dark:text-violet-400" />
      {children}
    </h2>
  );
}

/** One serif-styled mathematical line (unicode math, no external renderer). */
export function MathLine({ children }: { children: string }) {
  return (
    <div className="math-line" role="math">
      {children}
    </div>
  );
}

function VisualView({ v }: { v: Visual }) {
  if (v.kind === "graph") return <FunctionGraph spec={v.spec} />;
  if (v.kind === "lab") return <LabHost lab={v.lab} title={v.title} />;
  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-xl border bg-card p-4 text-foreground" role="img" aria-label={v.spec.alt}
        dangerouslySetInnerHTML={{ __html: v.spec.svg }} />
      {v.spec.caption && <figcaption className="text-center text-xs leading-relaxed text-muted-foreground">{v.spec.caption}</figcaption>}
    </figure>
  );
}

export function MathLessonView({ course, slug, navigate }: { course: MathCourse; slug: string; navigate: (hash: string) => void }) {
  const ref = allMathLessons(course).find((l) => l.lesson.slug === slug);
  const done = useMathProgress((s) => !!s.lessonsDone[slug]);
  const markLesson = useMathProgress((s) => s.markLesson);
  const lessonsDone = useMathProgress((s) => s.lessonsDone);
  const quizAnswers = useMathProgress((s) => s.quizAnswers);
  const diagnostic = useMathProgress((s) => s.diagnostic);
  const [openSolution, setOpenSolution] = useState<Record<string, boolean>>({});

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (!ref) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="text-lg font-semibold text-foreground">Lesson not found</p>
        <button onClick={() => navigate("#/math")} className="mt-3 text-sm font-medium text-violet-600 hover:underline">
          Back to the math course home
        </button>
      </div>
    );
  }

  const { lesson, part } = ref;
  const prev = neighborMathLesson(course, slug, -1);
  const next = neighborMathLesson(course, slug, 1);
  const lessonNumber = allMathLessons(course).findIndex((l) => l.lesson.slug === slug) + 1;
  const total = allMathLessons(course).length;
  const clearedPartners = diagnostic
    ? new Set(course.parts.filter((p) => {
        const s = diagnostic.areaScores[p.letter];
        return s && s.total > 0 && s.correct / s.total >= 0.8;
      }).map((p) => p.letter))
    : new Set<string>();
  const readiness = lessonReady(course, lesson, { lessonsDone, quizAnswers }, clearedPartners);

  return (
    <article className="math-lesson space-y-8">
      {/* ---------------- header ---------------- */}
      <header className="space-y-4">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <button onClick={() => navigate("#/math")} className="hover:text-foreground hover:underline">Math Course</button>
          <span>/</span>
          <button onClick={() => navigate(`#/math/part/${part.letter}`)} className="hover:text-foreground hover:underline">
            Part {part.letter} — {part.title}
          </button>
          <span>/</span>
          <span className="text-foreground">Lesson {String(lessonNumber).padStart(2, "0")} of {total}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
            {lesson.slug.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            <Clock className="h-3 w-3" /> {lesson.minutes} min
          </span>
          {done && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
              <CheckCircle2 className="h-3 w-3" /> completed
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{lesson.title}</h1>
        <p className="text-[15px] leading-7 text-muted-foreground">{lesson.summary}</p>

        <div className="rounded-xl border bg-card p-4 sm:p-5">
          <h2 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <ListChecks className="h-4 w-4" /> After this lesson you will be able to
          </h2>
          <ul className="space-y-1">
            {lesson.objectives.map((o, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                <InlineText text={o} />
              </li>
            ))}
          </ul>
        </div>

        {!readiness.ready && (
          <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/20">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" /> Before this lesson — you can read on, but these foundations will make it easier:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {readiness.unmet.map((l) => (
                <button key={l.slug} onClick={() => navigate(`#/math/lesson/${l.slug}`)}
                  className="rounded-full border border-amber-400/70 bg-background px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/40">
                  {l.slug.toUpperCase()} · {l.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ---------------- 1. everyday analogy ---------------- */}
      <section className="relative overflow-hidden rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-5 dark:border-violet-900/60 dark:from-violet-950/30 dark:to-card sm:p-6">
        <StepTitleInner n={1} label="The everyday picture" icon={Lightbulb} />
        <p className="mt-3 text-[15.5px] leading-8 text-foreground/95">{lesson.analogy.scene}</p>
        <p className="mt-2 border-l-4 border-violet-400 pl-4 text-[15.5px] font-medium leading-8 text-foreground">
          {lesson.analogy.bridge}
        </p>
      </section>

      {/* ---------------- 2. intuition ---------------- */}
      <section>
        <StepTitle n={2} icon={BookOpenCheck}>In plain words</StepTitle>
        <div className="mt-3 space-y-4 text-[15.5px] leading-8 text-foreground/90">
          {lesson.intuition.map((p, i) => (
            <p key={i}><InlineText text={p} /></p>
          ))}
        </div>
      </section>

      {/* ---------------- 3. terminology ---------------- */}
      <section>
        <StepTitle n={3} icon={GraduationCap}>The words mathematicians use</StepTitle>
        <p className="mt-2 text-sm text-muted-foreground">You already met the idea — now you can give it its proper name.</p>
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-2.5 font-semibold">Term</th>
                <th className="px-4 py-2.5 font-semibold">In plain words</th>
                <th className="px-4 py-2.5 font-semibold">Precisely</th>
              </tr>
            </thead>
            <tbody>
              {lesson.terminology.map((t) => (
                <tr key={t.term} className="border-b last:border-0">
                  <td className="px-4 py-3 align-top">
                    <span className="font-semibold text-foreground">{t.term}</span>
                    {t.symbol && <div className="math-line mt-0.5 text-sm">{t.symbol}</div>}
                  </td>
                  <td className="px-4 py-3 align-top text-muted-foreground">{t.plain}</td>
                  <td className="px-4 py-3 align-top text-foreground/90">{t.formal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------------- 4. visuals ---------------- */}
      <section>
        <StepTitle n={4} icon={FlaskConical}>See it — move it</StepTitle>
        <p className="mt-2 text-sm text-muted-foreground">Interactive: drag, slide, and watch the numbers follow. Play first, formulas after.</p>
        <div className="mt-3 space-y-5">
          {lesson.visuals.map((v, i) => <VisualView key={i} v={v} />)}
        </div>
      </section>

      {/* ---------------- 5. derivation ---------------- */}
      <section>
        <StepTitle n={5} icon={Wrench}>{lesson.derivation.title}</StepTitle>
        <p className="mt-2 text-[15px] leading-7 text-muted-foreground">{lesson.derivation.intro}</p>
        <ol className="mt-4 space-y-4">
          {lesson.derivation.steps.map((s, i) => (
            <li key={i} className="rounded-xl border bg-card p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed text-foreground/90">{s.do}</p>
                  <MathLine>{s.math}</MathLine>
                  {s.why && <p className="mt-1.5 text-xs italic leading-relaxed text-muted-foreground">why this is legal: {s.why}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4 rounded-xl border-2 border-violet-400/70 bg-violet-50/60 p-4 dark:border-violet-800 dark:bg-violet-950/25">
          <p className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">The result we just built</p>
          <MathLine>{lesson.derivation.result}</MathLine>
        </div>
      </section>

      {/* ---------------- 6. worked examples ---------------- */}
      <section>
        <StepTitle n={6} icon={PenLine}>Worked examples</StepTitle>
        <div className="mt-3 space-y-5">
          {lesson.examples.map((ex, i) => (
            <div key={i} className="rounded-xl border bg-card p-5">
              <h3 className="text-sm font-bold text-foreground">{ex.title}</h3>
              <p className="mt-1.5 rounded-lg bg-muted/50 px-3.5 py-2.5 text-sm leading-relaxed text-foreground/90">
                <span className="font-semibold text-muted-foreground">Problem. </span>
                <InlineText text={ex.problem} />
              </p>
              <ol className="mt-3 space-y-2.5">
                {ex.steps.map((s, j) => (
                  <li key={j} className="flex flex-col gap-1 rounded-lg border-border bg-background px-3.5 py-2.5">
                    <p className="text-sm leading-relaxed text-foreground/90">{s.do}</p>
                    <MathLine>{s.math}</MathLine>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Answer: <span className="font-normal">{ex.answer}</span>
              </p>
              {ex.check && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
                    Verify it with Python (real output)
                  </summary>
                  <pre className="custom-scroll mt-2 overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground">{ex.check.code}</pre>
                  <pre className="custom-scroll mt-1 overflow-x-auto rounded-lg border border-emerald-300/50 bg-emerald-50/40 p-3 font-mono text-xs leading-relaxed text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">{ex.check.output}</pre>
                  {ex.check.note && <p className="mt-1 text-xs text-muted-foreground">{ex.check.note}</p>}
                </details>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- 7. programming ---------------- */}
      <section>
        <StepTitle n={7} icon={Wrench}>Do it in Python</StepTitle>
        <p className="mt-2 text-[15px] leading-7 text-muted-foreground">{lesson.programming.intro}</p>
        <div className="mt-3 rounded-xl border bg-card">
          <div className="border-b bg-muted/40 px-4 py-2 text-xs font-semibold text-muted-foreground">
            program (run it yourself below — the shown output is machine-verified)
          </div>
          <pre className="custom-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-foreground">{lesson.programming.code}</pre>
          <div className="border-t border-emerald-300/40 bg-emerald-50/40 px-4 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300">
            output (produced by actually running it)
          </div>
          <pre className="custom-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-emerald-800 dark:text-emerald-300">{lesson.programming.output}</pre>
        </div>
        {lesson.programming.explanation.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {lesson.programming.explanation.map((e, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed text-foreground/85">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet-500" />
                <InlineText text={e} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <PythonPlayground initialCode={lesson.programming.code} editorHeight="h-56" compact />
        </div>
      </section>

      {/* ---------------- 8. ML connection ---------------- */}
      <section className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-5 dark:border-rose-900/50 dark:bg-rose-950/15 sm:p-6">
        <StepTitle n={8} icon={Cpu}>{lesson.mlConnection.title}</StepTitle>
        <div className="mt-2 space-y-3 text-[15px] leading-8 text-foreground/90">
          {lesson.mlConnection.body.map((p, i) => (
            <p key={i}><InlineText text={p} /></p>
          ))}
        </div>
        {lesson.mlConnection.usedBy.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">Used by:</span>
            {lesson.mlConnection.usedBy.map((u) => (
              <span key={u} className="rounded-full border border-rose-300/70 bg-background px-2.5 py-0.5 text-xs font-medium text-rose-800 dark:border-rose-800/70 dark:text-rose-300">
                {u}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* ---------------- misconceptions ---------------- */}
      <section>
        <div className="flex items-center gap-2.5 border-t pt-8">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-lg font-bold tracking-tight text-foreground">Common traps — and the way out</h2>
        </div>
        <div className="mt-3 space-y-3">
          {lesson.misconceptions.map((m, i) => (
            <div key={i} className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/15">
              <p className="flex items-start gap-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" /> “{m.myth}”
              </p>
              <p className="mt-1.5 pl-6 text-sm leading-relaxed text-muted-foreground">It feels right because {m.why}.</p>
              <p className="mt-1.5 flex items-start gap-2 pl-6 text-sm leading-relaxed text-foreground/90">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {m.reality}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- 9/10. exercises with solutions ---------------- */}
      <section>
        <StepTitle n={9} icon={PenLine}>Practice — with full solutions</StepTitle>
        <div className="mt-3 space-y-4">
          {lesson.exercises.map((ex, i) => (
            <div key={ex.id} className="rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                  ex.tier === "beginner" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" :
                  ex.tier === "intermediate" ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300" :
                  "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                )}>{ex.tier}</span>
                <h3 className="text-sm font-bold text-foreground">Exercise {i + 1}: {ex.title}</h3>
              </div>
              <p className="mt-2.5 text-[15px] leading-7 text-foreground/90"><InlineText text={ex.prompt} /></p>
              {ex.hint && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">Need a nudge? (hint)</summary>
                  <p className="mt-1.5 rounded-lg bg-muted/50 px-3.5 py-2 text-sm leading-relaxed text-muted-foreground">{ex.hint}</p>
                </details>
              )}
              {ex.starter && (
                <div className="mt-3">
                  <PythonPlayground
                    initialCode={ex.starter}
                    expectedOutput={ex.solution.check?.output}
                    editorHeight="h-40"
                    compact
                    onResult={(r) => {
                      if (r.checked?.passed) {
                        useMathProgress.getState().markExercisePassed(ex.id);
                      }
                    }}
                  />
                </div>
              )}
              <div className="mt-3">
                {openSolution[ex.id] ? (
                  <div className="rounded-xl border border-violet-300/70 bg-violet-50/40 p-4 dark:border-violet-900/60 dark:bg-violet-950/20">
                    <p className="text-sm font-semibold text-violet-800 dark:text-violet-300">Solution</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                      <span className="font-semibold">The plan: </span>
                      <InlineText text={ex.solution.approach} />
                    </p>
                    <ol className="mt-2 space-y-2">
                      {ex.solution.steps.map((s, j) => (
                        <li key={j} className="rounded-lg bg-background/70 px-3.5 py-2">
                          <p className="text-sm leading-relaxed text-foreground/90">{s.do}</p>
                          <MathLine>{s.math}</MathLine>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Answer: <span className="font-normal">{ex.solution.answer}</span>
                    </p>
                    {ex.solution.check && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">Python check (verified output)</summary>
                        <pre className="custom-scroll mt-2 overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs text-foreground">{ex.solution.check.code}</pre>
                        <pre className="custom-scroll mt-1 overflow-x-auto rounded-lg border border-emerald-300/50 bg-emerald-50/40 p-3 font-mono text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">{ex.solution.check.output}</pre>
                      </details>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpenSolution((s) => ({ ...s, [ex.id]: true }))}
                    className="rounded-lg border border-violet-300 px-4 py-2 text-sm font-medium text-violet-700 transition-colors hover:bg-violet-50 dark:border-violet-800 dark:text-violet-300 dark:hover:bg-violet-950/40"
                  >
                    Try it first — then reveal the worked solution
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- quiz ---------------- */}
      <section>
        <div className="flex items-center justify-between border-t pt-8">
          <h2 className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground">
            <Sigma className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            Check yourself
          </h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Three quick questions. A miss is a gift — it tells the revision radar exactly where to send you.
        </p>
        <div className="mt-4">
          <MathQuizCard lesson={lesson} />
        </div>
      </section>

      {/* ---------------- takeaways + navigation ---------------- */}
      <section className="rounded-xl border border-violet-300/60 bg-violet-50/50 p-5 dark:border-violet-900/50 dark:bg-violet-950/20 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-violet-800 dark:text-violet-300">
          <Lightbulb className="h-4 w-4" /> Keep these sentences
        </h2>
        <ul className="space-y-2">
          {lesson.takeaways.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
              <InlineText text={t} />
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-3 border-t pt-6">
        <button
          type="button"
          onClick={() => markLesson(slug, !done)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors",
            done ? "bg-emerald-700 hover:bg-emerald-800" : "bg-violet-600 hover:bg-violet-700"
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          {done ? "Completed — click to undo" : "Mark this lesson complete"}
        </button>
        <div className="ml-auto flex gap-2">
          {prev && (
            <button onClick={() => navigate(`#/math/lesson/${prev.lesson.slug}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-violet-400 hover:text-foreground">
              <ArrowLeft className="h-4 w-4" /> {prev.lesson.title.length > 26 ? prev.lesson.slug.toUpperCase() : prev.lesson.title}
            </button>
          )}
          {next && (
            <button onClick={() => navigate(`#/math/lesson/${next.lesson.slug}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-300 dark:hover:bg-violet-950/70">
              Next: {next.lesson.title.length > 26 ? next.lesson.slug.toUpperCase() : next.lesson.title} <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {!next && (
            <button onClick={() => navigate(`#/math/part/${part.letter}`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-300">
              <Home className="h-4 w-4" /> Back to Part {part.letter}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function StepTitleInner({ n, label, icon: Icon }: { n: number; label: string; icon: typeof Lightbulb }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">{n}</span>
      <Icon className="h-5 w-5 text-violet-600 dark:text-violet-400" />
      <h2 className="text-lg font-bold tracking-tight text-foreground">{label}</h2>
    </div>
  );
}
