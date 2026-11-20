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
            <code key={i} className="rounded bg-surface-inset px-1 py-0.5 font-mono text-[0.85em] text-viz-10">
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
        accent === "teal" ? "border-viz-10/40 bg-viz-10/10" : "border-warning-border bg-warning-bg/50",
      )}
    >
      <p className="flex items-start gap-2 text-sm font-semibold text-ink">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", accent === "teal" ? "text-viz-10" : "text-gold-600")} />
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
                !reveal && "border-border-subtle bg-surface text-ink-2 hover:border-viz-10/60 hover:bg-surface",
                reveal && o.correct && "border-success-text bg-success-bg text-success-text",
                reveal && !o.correct && isPicked && "border-danger-text bg-danger-bg text-danger-text",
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
    <figure className="overflow-hidden rounded-xl border border-editor-border bg-editor-bg shadow-e2">
      <figcaption className="flex items-center gap-2 border-b border-editor-border px-4 py-2 text-xs font-semibold text-editor-ink/70">
        <span className="flex gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-editor-err/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning-text/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-success-text/80" />
        </span>
        {title}
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3.5 text-[12.5px] leading-relaxed text-editor-ink">
        <code className="font-mono">{code}</code>
      </pre>
      {note || produces ? (
        <div className="border-t border-editor-border bg-editor-chrome/60 px-4 py-2.5 text-xs leading-relaxed text-editor-ink/70">
          {produces ? (
            <p>
              <span className="font-semibold text-editor-ok">Produces: </span>
              {produces}
            </p>
          ) : null}
          {note ? (
            <p className={produces ? "mt-1" : ""}>
              <span className="font-semibold text-editor-warn">Notice: </span>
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
        <h2 className="mt-2 border-l-4 border-viz-10 pl-3 font-serif text-xl font-semibold text-ink">
          {block.text}
        </h2>
      );
    case "chart": {
      const c: ChartSpec = block.chart;
      return (
        <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-e1">
          <ChartRenderer spec={c} />
          {block.why ? (
            <figcaption className="mt-2 flex gap-2 rounded-lg bg-surface-subtle px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-text" />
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
        <div className="rounded-xl border-l-4 border-viz-10 bg-viz-10/10 px-4 py-3">
          <p className="font-serif text-base font-semibold text-viz-10">{block.term}</p>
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
        info: { icon: Info, cls: "border-blue-200 bg-blue-50/70 text-blue-800" },
        warning: { icon: AlertTriangle, cls: "border-danger-border bg-danger-bg/70 text-danger-text" },
        success: { icon: CheckCircle2, cls: "border-success-border bg-success-bg/70 text-success-text" },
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
        <figure className="overflow-x-auto rounded-xl border border-border-subtle bg-surface shadow-e1">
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
                <tr key={i} className="border-b border-border-subtle last:border-b-0">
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
            <figcaption className="border-t border-border-subtle px-3.5 py-2 text-xs leading-relaxed text-ink-3">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case "interpretation":
      return (
        <div className="space-y-3">
          <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-e1">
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
            <figure className="rounded-xl border border-border-subtle bg-surface p-4 shadow-e1">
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
          <ListChecks className="h-4 w-4 text-viz-10" />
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
                !reveal && "border-border-subtle bg-surface text-ink-2 hover:border-viz-10/60",
                reveal && o.correct && "border-success-text bg-success-bg text-success-text",
                reveal && !o.correct && isPicked && "border-danger-text bg-danger-bg text-danger-text",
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
            className="mt-2.5 rounded-full bg-viz-10 px-4 py-1.5 text-xs font-semibold text-ink-inverse hover:bg-viz-10/85"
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
        <button onClick={() => navigate("#/viz")} className="mt-3 text-sm font-semibold text-viz-10">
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
        <button className="hover:text-viz-10" onClick={() => navigate("#/viz")}>
          Data Visualization
        </button>
        <ChevronRight className="h-3 w-3" />
        <button className="hover:text-viz-10" onClick={() => navigate(`#/viz/part/${ref.partLetter}`)}>
          Part {ref.partLetter} · {ref.partTitle}
        </button>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-ink-2">{lesson.title}</span>
      </nav>

      <header className="mb-8">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-viz-10">
          <span className="rounded bg-viz-10/10 px-2 py-0.5 font-mono">{lesson.slug}</span>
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
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-viz-10" />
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
        <div className="mt-10 rounded-xl border-2 border-viz-10/30 bg-viz-10/10 p-5">
          <p className="text-sm font-bold text-viz-10">Carry these forward</p>
          <ul className="mt-2 space-y-1.5">
            {lesson.takeaways.map((t) => (
              <li key={t} className="flex gap-2 text-sm leading-relaxed text-ink-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-viz-10" />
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
            className="group flex items-center gap-2 rounded-lg border border-border-subtle px-4 py-2.5 text-left transition-colors hover:border-viz-10/60"
          >
            <ArrowLeft className="h-4 w-4 text-ink-3 group-hover:text-viz-10" />
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-3">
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
            className="group flex items-center gap-2 rounded-lg border border-border-subtle px-4 py-2.5 text-right transition-colors hover:border-viz-10/60"
          >
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-3">
                Next · {next.lesson.slug}
              </span>
              <span className="text-sm font-semibold text-ink-2">{next.lesson.title}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-ink-3 group-hover:text-viz-10" />
          </button>
        ) : (
          <button
            onClick={() => navigate("#/viz/playground")}
            className="group flex items-center gap-2 rounded-lg bg-viz-10 px-4 py-2.5 text-ink-inverse transition-colors hover:bg-viz-10/85"
          >
            To the Playground
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </nav>
    </article>
  );
}
