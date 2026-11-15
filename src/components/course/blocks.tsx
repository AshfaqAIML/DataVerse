"use client";

/**
 * Lesson block renderers.
 *
 * Renders every block kind from the course content model, in reading order,
 * with the progressive-disclosure structure the content was authored in:
 * intuition first, concepts next, code and outputs after, practice last.
 *
 * Code blocks display their REAL output (verified at build time by
 * scripts/verify-course-outputs.ts) in a paired output panel, with the
 * author's line-by-line explanation available directly below.
 */
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Flame,
  Info,
  Lightbulb,
  ListOrdered,
  Sparkles,
  Table2,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block } from "@/lib/course/types";
import { PythonPlayground } from "@/components/playground/PythonPlayground";
import { useCourseProgress } from "@/lib/course/progress";

/** Props forwarded to the embedded playground (packages, labels, notes). */
export type PlaygroundProps = Partial<
  Pick<React.ComponentProps<typeof PythonPlayground>, "packages" | "engineLabel" | "firstLoadNote">
>;

/** Tiny inline markdown: `code`, **bold**, *italic*. */
export function InlineText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={i}
              className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={i} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return (
            <em key={i} className="italic">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

const CALLOUT_STYLES = {
  tip: {
    icon: Lightbulb,
    wrapper: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30",
    iconClass: "text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    icon: AlertTriangle,
    wrapper: "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30",
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  info: {
    icon: Info,
    wrapper: "border-sky-200 bg-sky-50/70 dark:border-sky-900/60 dark:bg-sky-950/30",
    iconClass: "text-sky-600 dark:text-sky-400",
  },
  analogy: {
    icon: Sparkles,
    wrapper: "border-violet-200 bg-violet-50/70 dark:border-violet-900/60 dark:bg-violet-950/30",
    iconClass: "text-violet-600 dark:text-violet-400",
  },
} as const;

function CodeOutput({ output, note }: { output: string; note?: string }) {
  return (
    <div className="rounded-lg border border-l-2 border-l-emerald-500 bg-muted/50 px-4 py-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        Real output — verified by actually running this code
      </div>
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-foreground">
        {output}
      </pre>
      {note && (
        <p className="mt-2 border-t pt-2 text-xs leading-relaxed text-muted-foreground">
          <InlineText text={note} />
        </p>
      )}
    </div>
  );
}

function ExplainList({ explain }: { explain: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border bg-background">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-foreground hover:bg-muted/40"
        aria-expanded={open}
      >
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
        <span>Explain the output, line by line</span>
      </button>
      {open && (
        <ul className="space-y-2.5 border-t px-4 py-3">
          {explain.map((line, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                {i + 1}
              </span>
              <InlineText text={line} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TryItBlock({ block, playgroundProps }: { block: Extract<Block, { kind: "tryIt" }> ; playgroundProps?: PlaygroundProps }) {
  const exerciseId = `tryit:${block.title}`;
  const passed = useCourseProgress((s) => s.exercisesPassed[exerciseId]);
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          <Flame className="h-3.5 w-3.5" />
          Try it yourself
        </span>
        {passed && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> tried successfully
          </span>
        )}
      </div>
      {block.task && (
        <p className="text-[15px] leading-7 text-foreground/90">
          <InlineText text={block.task} />
        </p>
      )}
      <PythonPlayground
        initialCode={block.code}
        compact
        {...playgroundProps}
        onResult={(r) => {
          if (r.ok) useCourseProgress.getState().markExercisePassed(exerciseId);
        }}
      />
      {block.hint && (
        <details className="group rounded-lg border bg-muted/30 px-4 py-2.5">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground group-open:text-foreground">
            Need a hint?
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">
            <InlineText text={block.hint} />
          </p>
        </details>
      )}
    </div>
  );
}

function CalloutBlock({ block }: { block: Extract<Block, { kind: "callout" }> }) {
  const style = CALLOUT_STYLES[block.tone];
  const Icon = style.icon;
  return (
    <aside className={cn("rounded-lg border px-4 py-3.5", style.wrapper)}>
      <div className="flex gap-3">
        <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", style.iconClass)} />
        <div>
          {block.title && <p className="mb-1 text-sm font-semibold text-foreground">{block.title}</p>}
          <p className="text-sm leading-relaxed text-foreground/85">
            <InlineText text={block.text} />
          </p>
        </div>
      </div>
    </aside>
  );
}

export function BlockView({ block, playgroundProps }: { block: Block; playgroundProps?: PlaygroundProps }) {
  switch (block.kind) {
    case "text":
      return (
        <p className="text-[15px] leading-7 text-foreground/90">
          <InlineText text={block.text} />
        </p>
      );

    case "heading":
      return (
        <h3 className="!mt-10 flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground">
          <span className="h-5 w-1 rounded-full bg-emerald-500" />
          {block.text}
        </h3>
      );

    case "code": {
      const isRepl = block.lang === "repl";
      const isBash = block.lang === "bash";
      return (
        <figure className="space-y-3">
          {block.title && (
            <figcaption className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {block.title}
            </figcaption>
          )}
          <div className="overflow-hidden rounded-lg border bg-zinc-950">
            {(block.title || isRepl || isBash) && (
              <div className="flex items-center gap-2 border-b border-zinc-800 px-3 py-1.5">
                <Terminal className="h-3.5 w-3.5 text-zinc-500" />
                <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                  {isRepl
                    ? "REPL session — lines after >>> are Python's answers"
                    : isBash
                      ? "Terminal"
                      : "Python"}
                </span>
              </div>
            )}
            <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-zinc-100">
              {block.code.trimEnd()}
            </pre>
          </div>

          {block.expectError && !block.output && (
            <div className="rounded-lg border border-l-2 border-l-red-500 bg-red-50/60 px-4 py-3 dark:bg-red-950/30">
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-red-700 dark:text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                This code deliberately crashes — the real error is:
              </div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-red-700 dark:text-red-300">
                {block.expectError}
              </pre>
            </div>
          )}

          {block.output !== undefined && <CodeOutput output={block.output} note={block.outputNote} />}
          {block.explain && block.explain.length > 0 && <ExplainList explain={block.explain} />}
        </figure>
      );
    }

    case "tryIt":
      return <TryItBlock block={block} playgroundProps={playgroundProps} />;

    case "visual":
      return (
        <figure className="space-y-2.5">
          <figcaption className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {block.title}
          </figcaption>
          <div className="overflow-x-auto rounded-lg border bg-muted/40 px-4 py-4">
            <pre className="font-mono text-[12.5px] leading-relaxed text-foreground/90">{block.ascii.trimEnd()}</pre>
          </div>
          {block.caption && (
            <p className="text-xs leading-relaxed text-muted-foreground">{block.caption}</p>
          )}
        </figure>
      );

    case "table":
      return (
        <figure className="space-y-2.5">
          {block.title && (
            <figcaption className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Table2 className="h-3.5 w-3.5" />
              {block.title}
            </figcaption>
          )}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-muted/60">
                  {block.headers.map((h, i) => (
                    <th key={i} className="border-b px-4 py-2.5 text-left font-semibold text-foreground">
                      <InlineText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, ri) => (
                  <tr key={ri} className={ri % 2 === 1 ? "bg-muted/20" : undefined}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="border-b border-border/60 px-4 py-2.5 align-top text-foreground/90">
                        <InlineText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && (
            <p className="text-xs leading-relaxed text-muted-foreground">{block.caption}</p>
          )}
        </figure>
      );

    case "callout":
      return <CalloutBlock block={block} />;

    case "steps":
      return (
        <div className="space-y-2.5">
          {block.title && (
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ListOrdered className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {block.title}
            </p>
          )}
          <ol className="space-y-3">
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {i + 1}
                </span>
                <p className="text-[15px] leading-7 text-foreground/90">
                  <InlineText text={item} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      );

    default:
      return null;
  }
}

export function BlocksList({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
