"use client";

/**
 * DataVizLessonView — the course's lesson reader. Renders every block
 * kind, with REAL charts (shared engine), interactive interpretation
 * exercises and knowledge-check quizzes, then takeaways and prev/next.
 */
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
} from "lucide-react";
import type {
  ChartSpec,
  DataVizBlock,
  DataVizCourse,
  QuizItem,
  QuizOption,
} from "@/lib/dataviz/types";
import { allDataVizLessons, neighborDataVizLesson } from "@/lib/dataviz/types";
import { ChartRenderer } from "./charts";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------ inline text */

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**"))
          return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("*") && p.endsWith("*") && p.length > 2)
          return <em key={i}>{p.slice(1, -1)}</em>;
        if (p.startsWith("`") && p.endsWith("`"))
          return (
            <code key={i} className="rounded bg-surface-inset px-1 py-0.5 font-mono text-[0.85em] text-teal-700 dark:text-teal-300 dark:text-teal-300">
              {p.slice(1, -1)}
            </code>
          );
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/* ------------------------------------------------- interactive MCQ panels */

function McqPanel({
  prompt,
  options,
  explanation,
  accent,
  icon,
}: {
  prompt: string;
  options: QuizOption[];
  explanation: string;
  accent: "teal" | "orange";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const Icon = icon;
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        accent === "teal" ? "border-teal-200 bg-teal-500/10/50" : "border-orange-200 bg-orange-50/50",
      )}
    >
      <p className="flex items-start gap-2 text-sm font-semibold text-ink">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", accent === "teal" ? "text-teal-700 dark:text-teal-300" : "text-orange-600")} />
        <Inline text={prompt} />
      </p>
      <div className="mt-3 space-y-1.5">
        {options.map((o) => {
          const reveal = picked !== null;
          const isPicked = picked === o.text;
          return (
            <button
              key={o.text}
              disabled={reveal}
              onClick={() => setPicked(o.text)}
              className={cn(
                "w-full rounded-lg border px-3.5 py-2 text-left text-sm transition-colors",
                !reveal && "border-border-subtle bg-surface text-ink-2 hover:border-teal-500 hover:bg-surface",
                reveal && o.correct && "border-green-600 bg-green-50 text-green-900",
                reveal && !o.correct && isPicked && "border-red-400 bg-red-50 text-red-900",
                reveal && !o.correct && !isPicked && "border-border-subtle bg-surface opacity-55",
              )}
            >
              <Inline text={o.text} />
              {reveal && isPicked ? (
                <span className="mt-1 block text-xs leading-relaxed text-ink-2">{o.feedback}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {picked ? (
        <p className="mt-3 rounded-lg bg-surface/80 px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
          <strong>Why: </strong>
          <Inline text={explanation} />
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ blocks */

function CodeBlock({
  title,
  code,
  note,
  produces,
}: {
  title: string;
  code: string;
  note?: string;
  produces?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-md">
      <figcaption className="flex items-center gap-2 border-b border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300">
        <span className="flex gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
        </span>
        {title}
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3.5 text-[12.5px] leading-relaxed text-slate-100">
        <code className="font-mono">{code}</code>
      </pre>
      {note || produces ? (
        <div className="border-t border-slate-700 bg-slate-800/60 px-4 py-2.5 text-xs leading-relaxed text-slate-300">
          {produces ? (
            <p>
              <span className="font-semibold text-teal-300">Produces: </span>
              {produces}
            </p>
          ) : null}
          {note ? (
            <p className={produces ? "mt-1" : ""}>
              <span className="font-semibold text-orange-300">Notice: </span>
              {note}
            </p>
          ) : null}
        </div>
      ) : null}
    </figure>
  );
}

function BlockView({ block }: { block: DataVizBlock }) {
  switch (block.kind) {
    case "text":
      return (
        <p className="text-[15px] leading-[1.75] text-ink-2">
          <Inline text={block.text} />
        </p>
      );
    case "heading":
      return (
        <h2 className="mt-2 border-l-4 border-teal-600 pl-3 font-serif text-xl font-semibold text-ink">
          {block.text}
        </h2>
      );
    case "chart": {
      const c: ChartSpec = block.chart;
      return (
        <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-sm">
          <ChartRenderer spec={c} />
          {block.why ? (
            <figcaption className="mt-2 flex gap-2 rounded-lg bg-surface-subtle px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>
                <strong>Why this design: </strong>
                <Inline text={block.why} />
              </span>
            </figcaption>
          ) : null}
        </figure>
      );
    }
    case "code":
      return <CodeBlock title={block.title} code={block.code} note={block.note} produces={block.produces} />;
    case "definition":
      return (
        <div className="rounded-xl border-l-4 border-teal-600 bg-teal-500/10/50 px-4 py-3">
          <p className="font-serif text-base font-semibold text-teal-800 dark:text-teal-200">{block.term}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-2">
            <Inline text={block.informal} />
          </p>
          {block.why ? (
            <p className="mt-1.5 text-xs leading-relaxed text-ink-3">
              <Inline text={block.why} />
            </p>
          ) : null}
        </div>
      );
    case "callout": {
      const tones = {
        info: { icon: Info, cls: "border-sky-200 bg-sky-50/70 text-sky-800" },
        warning: { icon: AlertTriangle, cls: "border-red-200 bg-red-50/70 text-red-800" },
        success: { icon: CheckCircle2, cls: "border-green-200 bg-green-50/70 text-green-800" },
      } as const;
      const t = tones[block.tone];
      const Icon = t.icon;
      return (
        <div className={cn("flex gap-3 rounded-xl border px-4 py-3.5", t.cls)}>
          <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <div>
            <p className="text-sm font-bold">{block.title}</p>
            <p className="mt-1 text-sm leading-relaxed opacity-90">
              <Inline text={block.text} />
            </p>
          </div>
        </div>
      );
    }
    case "table":
      return (
        <figure className="overflow-x-auto rounded-xl border border-border-subtle bg-surface shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-subtle">
                {block.headers.map((h) => (
                  <th key={h} className="px-3.5 py-2.5 text-xs font-bold uppercase tracking-wide text-ink-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-b-0">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3.5 py-2 text-ink-2">
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {block.caption ? (
            <figcaption className="border-t border-slate-100 px-3.5 py-2 text-xs leading-relaxed text-ink-3">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case "interpretation":
      return (
        <div className="space-y-3">
          <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-sm">
            <ChartRenderer spec={block.chart} />
          </figure>
          <McqPanel
            prompt={block.prompt}
            options={block.options}
            explanation={block.explanation}
            accent="orange"
            icon={Sparkles}
          />
        </div>
      );
    case "exercise":
      return (
        <div className="space-y-3">
          {block.chart ? (
            <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-sm">
              <ChartRenderer spec={block.chart} />
            </figure>
          ) : null}
          <McqPanel
            prompt={block.prompt}
            options={block.options}
            explanation={block.explanation}
            accent="teal"
            icon={Target}
          />
        </div>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------- quiz */

function LessonQuiz({ quiz }: { quiz: QuizItem[] }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const q = quiz[idx];
  if (!q) return null;
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-subtle/60 p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          <ListChecks className="h-4 w-4 text-teal-700 dark:text-teal-300" />
          Knowledge check
        </p>
        <p className="text-xs font-semibold text-ink-3">
          {idx + 1} / {quiz.length} · {right} correct
        </p>
      </div>
      <p className="text-sm font-semibold text-ink">
        <Inline text={q.prompt} />
      </p>
      <div className="mt-3 space-y-1.5">
        {q.options.map((o) => {
          const reveal = picked !== null;
          const isPicked = picked === o.text;
          return (
            <button
              key={o.text}
              disabled={reveal}
              onClick={() => {
                setPicked(o.text);
                if (o.correct) setRight((r) => r + 1);
              }}
              className={cn(
                "w-full rounded-lg border px-3.5 py-2 text-left text-sm transition-colors",
                !reveal && "border-border-subtle bg-surface text-ink-2 hover:border-teal-500",
                reveal && o.correct && "border-green-600 bg-green-50 text-green-900",
                reveal && !o.correct && isPicked && "border-red-400 bg-red-50 text-red-900",
                reveal && !o.correct && !isPicked && "border-border-subtle bg-surface opacity-55",
              )}
            >
              <Inline text={o.text} />
              {reveal && isPicked ? (
                <span className="mt-1 block text-xs leading-relaxed text-ink-2">{o.feedback}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {picked ? (
        <div className="mt-3">
          <p className="rounded-lg bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
            <strong>Why: </strong>
            <Inline text={q.explanation} />
          </p>
          <button
            onClick={() => {
              setIdx((i) => (i + 1) % quiz.length);
              setPicked(null);
            }}
            className="mt-2.5 rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
          >
            {idx + 1 < quiz.length ? "Next question →" : "Back to start ↺"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ reader */

export function DataVizLessonView({
  course,
  slug,
  navigate,
}: {
  course: DataVizCourse;
  slug: string;
  navigate: (hash: string) => void;
}) {
  const all = allDataVizLessons(course);
  const ref = all.find((r) => r.lesson.slug === slug);
  if (!ref) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-sm text-ink-3">Lesson {slug} not found.</p>
        <button onClick={() => navigate("#/viz")} className="mt-3 text-sm font-semibold text-teal-700 dark:text-teal-300">
          ← Back to the course
        </button>
      </div>
    );
  }
  const { lesson } = ref;
  const { prev, next } = neighborDataVizLesson(course, slug);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
        <button className="hover:text-teal-700 dark:text-teal-300" onClick={() => navigate("#/viz")}>
          Data Visualization
        </button>
        <ChevronRight className="h-3 w-3" />
        <button className="hover:text-teal-700 dark:text-teal-300" onClick={() => navigate(`#/viz/part/${ref.partLetter}`)}>
          Part {ref.partLetter} · {ref.partTitle}
        </button>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-ink-2">{lesson.title}</span>
      </nav>

      <header className="mb-8">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
          <span className="rounded bg-teal-500/10 px-2 py-0.5 font-mono">{lesson.slug}</span>
          {lesson.tool ? <span className="rounded bg-surface-inset px-2 py-0.5 text-ink-3">{lesson.tool}</span> : null}
          <span className="flex items-center gap-1 text-ink-3">
            <Clock className="h-3 w-3" />
            {lesson.minutes} min
          </span>
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-ink">{lesson.title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
          <Inline text={lesson.summary} />
        </p>
        {lesson.objectives.length ? (
          <div className="mt-4 rounded-xl border border-border-subtle bg-surface px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-3">
              <BookOpen className="h-3.5 w-3.5" />
              By the end of this lesson you can
            </p>
            <ul className="mt-2 space-y-1">
              {lesson.objectives.map((o) => (
                <li key={o} className="flex gap-2 text-xs leading-relaxed text-ink-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-300" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <div className="space-y-6">
        {lesson.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
      </div>

      {lesson.takeaways.length ? (
        <div className="mt-10 rounded-xl border-2 border-teal-100 bg-teal-500/10/40 p-5">
          <p className="text-sm font-bold text-teal-800 dark:text-teal-200">Carry these forward</p>
          <ul className="mt-2 space-y-1.5">
            {lesson.takeaways.map((t) => (
              <li key={t} className="flex gap-2 text-sm leading-relaxed text-ink-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                <Inline text={t} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {lesson.quiz.length ? (
        <div className="mt-8">
          <LessonQuiz quiz={lesson.quiz} />
        </div>
      ) : null}

      <nav className="mt-10 flex items-center justify-between gap-3 border-t border-border-subtle pt-5">
        {prev ? (
          <button
            onClick={() => navigate(`#/viz/lesson/${prev.lesson.slug}`)}
            className="group flex items-center gap-2 rounded-lg border border-border-subtle px-4 py-2.5 text-left transition-colors hover:border-teal-500"
          >
            <ArrowLeft className="h-4 w-4 text-ink-3 group-hover:text-teal-600 dark:text-teal-300" />
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-ink-3">
                Previous · {prev.lesson.slug}
              </span>
              <span className="text-sm font-semibold text-ink-2">{prev.lesson.title}</span>
            </span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button
            onClick={() => navigate(`#/viz/lesson/${next.lesson.slug}`)}
            className="group flex items-center gap-2 rounded-lg border border-border-subtle px-4 py-2.5 text-right transition-colors hover:border-teal-500"
          >
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-ink-3">
                Next · {next.lesson.slug}
              </span>
              <span className="text-sm font-semibold text-ink-2">{next.lesson.title}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-ink-3 group-hover:text-teal-600 dark:text-teal-300" />
          </button>
        ) : (
          <button
            onClick={() => navigate("#/viz/playground")}
            className="group flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-white transition-colors hover:bg-teal-800"
          >
            To the Playground
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </nav>
    </article>
  );
}
