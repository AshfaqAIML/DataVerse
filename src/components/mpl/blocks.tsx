"use client";

/**
 * Matplotlib lesson block renderers.
 *
 * Extends the base course block renderer with the three matplotlib-specific
 * kinds:
 *
 *   - plotDoc: a complete reference card per plotting call (purpose,
 *     signature, parameters, returns, verified example, common mistakes,
 *     related calls, practical applications)
 *   - plotDemo: a rendered-figure demo — the code runs on the real
 *     in-browser matplotlib engine and the figure the code created is shown
 *   - plotViz: the interactive structure visualizations (PlotViz.tsx)
 *
 * tryIt blocks are rendered here too (not delegated) so they run on the
 * matplotlib-enabled playground and record progress in the matplotlib
 * course store. Everything else delegates to the shared BlockView from the
 * course model.
 */
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookText,
  CheckCircle2,
  ChevronDown,
  Flame,
  Info,
  Link2,
  Loader2,
  Play,
  RefreshCw,
  Terminal,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlotDocBlock, MplBlock } from "@/lib/mplcourse/types";
import { BlockView, InlineText } from "@/components/course/blocks";
import { PlotViz } from "./PlotViz";
import { AnimationFrameViewer } from "./frames";
import { InteractFigure } from "./interactive";
import { PythonPlayground } from "@/components/playground/PythonPlayground";
import { useMplProgress } from "@/lib/mplcourse/progress";
import { usePyodide } from "@/components/playground/usePyodide";
import { CopyButton } from "@/components/textbook/chrome";

export const MPL_PLAYGROUND_PROPS = {
  packages: ["matplotlib"] as string[],
  engineLabel: "Matplotlib playground",
  firstLoadNote:
    "First run downloads the Python + matplotlib engine once (~12 MB, cached afterwards by your browser); lessons that import pandas load its wheel the same way.",
};

// ---------------------------------------------------------------------------
// tryIt — Matplotlib playground + matplotlib progress store
// ---------------------------------------------------------------------------

function MplTryItBlock({ block }: { block: Extract<MplBlock, { kind: "tryIt" }> }) {
  const exerciseId = `mpl-tryit:${block.title}`;
  const passed = useMplProgress((s) => s.exercisesPassed[exerciseId]);
  const markPassed = useMplProgress((s) => s.markExercisePassed);
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
          <Flame className="h-3.5 w-3.5" />
          Try it yourself
        </span>
        {passed && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400">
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
        {...MPL_PLAYGROUND_PROPS}
        onResult={(r) => {
          if (r.ok) markPassed(exerciseId);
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

// ---------------------------------------------------------------------------
// plotDoc — the complete reference card
// ---------------------------------------------------------------------------

function VerifiedOutput({ output }: { output: string }) {
  return (
    <div className="rounded-lg border border-l-2 border-l-teal-500 bg-muted/50 px-4 py-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <CheckCircle2 className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" />
        Real output — verified by actually running this example
      </div>
      <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-foreground">{output}</pre>
    </div>
  );
}

function PlotDocCard({ block: doc }: { block: PlotDocBlock }) {
  const [paramsOpen, setParamsOpen] = useState(true);
  const hasExampleError = !!doc.exampleExpectError && !doc.exampleOutput;

  return (
    <section className="overflow-hidden rounded-xl border border-teal-200 bg-card dark:border-teal-900/60">
      {/* header */}
      <header className="border-b border-teal-100 bg-teal-50/60 px-5 py-4 dark:border-teal-900/60 dark:bg-teal-950/30">
        <div className="flex flex-wrap items-center gap-2">
          <BookText className="h-4 w-4 text-teal-700 dark:text-teal-300" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400">
            Plot reference
          </span>
        </div>
        <h4 className="mt-1.5 font-mono text-lg font-bold text-foreground">{doc.name}</h4>
        <p className="mt-1 text-sm leading-relaxed text-foreground/85">{doc.purpose}</p>
      </header>

      <div className="space-y-5 px-5 py-5">
        {/* syntax */}
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <Terminal className="h-3.5 w-3.5" /> Syntax
          </p>
          <div className="overflow-x-auto rounded-lg border border-editor-border bg-editor-bg px-4 py-3">
            <div className="flex items-start gap-2">
              <pre className="min-w-0 flex-1 font-mono text-[13px] leading-relaxed text-editor-ink">{doc.signature}</pre>
              <CopyButton text={doc.signature} className="shrink-0 text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
            </div>
          </div>
        </div>

        {/* purpose detail */}
        {doc.purposeDetail && (
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">Purpose</p>
            <p className="text-[15px] leading-7 text-foreground/90">
              <InlineText text={doc.purposeDetail} />
            </p>
          </div>
        )}

        {/* parameters */}
        {doc.params.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setParamsOpen(!paramsOpen)}
              className="mb-1.5 flex w-full items-center gap-2 text-left text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
            >
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !paramsOpen && "-rotate-90")} />
              Parameters ({doc.params.length})
            </button>
            {paramsOpen && (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="border-b px-3 py-2 font-semibold">Parameter</th>
                      <th className="border-b px-3 py-2 font-semibold">Type</th>
                      <th className="border-b px-3 py-2 font-semibold">What it does</th>
                      <th className="border-b px-3 py-2 font-semibold">Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doc.params.map((p) => (
                      <tr key={p.name} className="align-top even:bg-muted/20">
                        <td className="border-b border-border/60 px-3 py-2.5 font-mono text-[13px] font-semibold text-teal-800 dark:text-teal-300">
                          {p.name}
                          {p.required && (
                            <span className="ml-1.5 rounded bg-teal-100 px-1.5 py-0.5 text-[11px] font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                              required
                            </span>
                          )}
                        </td>
                        <td className="border-b border-border/60 px-3 py-2.5 font-mono text-xs text-muted-foreground">{p.type}</td>
                        <td className="border-b border-border/60 px-3 py-2.5 leading-relaxed text-foreground/90">
                          <InlineText text={p.description} />
                        </td>
                        <td className="border-b border-border/60 px-3 py-2.5 font-mono text-xs text-muted-foreground">
                          {p.example ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* returns */}
        <div className="rounded-lg border bg-muted/30 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Returns</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/90">
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">{doc.returns.type}</span>{" "}
            — <InlineText text={doc.returns.description} />
          </p>
        </div>

        {/* example */}
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <Wrench className="h-3.5 w-3.5" /> Example
          </p>
          <div className="space-y-2.5">
            <div className="overflow-hidden rounded-lg border border-editor-border bg-editor-bg">
              <div className="flex items-center justify-between border-b border-editor-border bg-editor-chrome px-3 py-1">
                <span className="font-mono text-[11px] uppercase tracking-wide text-editor-ink/60">Example</span>
                <CopyButton text={doc.example} className="text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
              </div>
              <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-editor-ink">{doc.example.trimEnd()}</pre>
            </div>
            {doc.exampleOutput !== undefined && <VerifiedOutput output={doc.exampleOutput} />}
            {hasExampleError && (
              <div className="rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-4 py-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-danger-text">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  This example deliberately crashes — the real error is:
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-danger-text">
                  {doc.exampleExpectError}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* common mistakes */}
        {doc.commonMistakes.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-warning-text">
              <AlertTriangle className="h-3.5 w-3.5" /> Common mistakes
            </p>
            <div className="space-y-2.5">
              {doc.commonMistakes.map((m, i) => (
                <div key={i} className="rounded-lg border border-warning-border/70 bg-warning-bg/40 p-3.5">
                  <p className="text-sm font-semibold text-foreground">{m.mistake}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    <span className="font-medium text-foreground/80">Why: </span>
                    <InlineText text={m.why} />
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">Fix: </span>
                    <InlineText text={m.fix} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* related */}
        {doc.related.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <Link2 className="h-3.5 w-3.5" /> Related calls
            </p>
            <div className="flex flex-wrap gap-1.5">
              {doc.related.map((r) => (
                <span
                  key={r.name}
                  title={r.relation}
                  className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-1 text-xs text-foreground/90"
                >
                  <code className="font-mono font-semibold text-teal-800 dark:text-teal-300">{r.name}</code>
                  <span className="text-muted-foreground">— {r.relation}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* applications */}
        {doc.applications.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <ArrowRight className="h-3.5 w-3.5" /> Practical applications
            </p>
            <ul className="space-y-1.5">
              {doc.applications.map((a, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-teal-300" />
                  <InlineText text={a} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* notes */}
        {doc.notes && (
          <aside className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50/60 px-4 py-3 dark:border-blue-900/60 dark:bg-blue-950/30">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
            <p className="text-sm leading-relaxed text-foreground/85">
              <InlineText text={doc.notes} />
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// plotDemo — a rendered figure, produced by real code in the browser
// ---------------------------------------------------------------------------

function DemoFigureRunner({ code }: { code: string }) {
  const { run, loadingEngine, running, engineError } = usePyodide();
  const [images, setImages] = useState<string[]>([]);
  const [stdout, setStdout] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ranOnce, setRanOnce] = useState(false);
  const busy = running || loadingEngine;

  const doRun = async () => {
    setImages([]);
    setStdout("");
    setError(null);
    const r = await run(code, { packages: ["matplotlib"] });
    setImages(r.images ?? []);
    setStdout(r.stdout);
    setError(r.error);
    setRanOnce(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void doRun()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : ranOnce ? <RefreshCw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {!ranOnce ? "Run this figure" : "Run again"}
        </button>
        <span className="text-xs text-muted-foreground">
          {!ranOnce
            ? "Executes on the real Python + matplotlib engine in your browser"
            : busy
              ? loadingEngine
                ? "Downloading the engine once…"
                : "Running…"
              : "Rendered by your browser — this is exactly what the code draws"}
        </span>
      </div>

      {engineError && (
        <div className="rounded-lg border border-warning-border bg-warning-bg px-4 py-2.5 text-sm font-medium text-warning-text">
          {engineError} Reload the page and try again.
        </div>
      )}
      {error && !engineError && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-4 py-2.5 font-mono text-[13px] text-danger-text">
          {error.replace(/\n$/, "")}
        </pre>
      )}
      {stdout && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border bg-muted/40 px-4 py-2.5 font-mono text-[13px] text-foreground">{stdout.replace(/\n$/, "")}</pre>
      )}

      {images.length > 0 && (
        <div className="space-y-3">
          {images.map((b64, i) => (
            <figure key={i} className="overflow-hidden rounded-xl border border-border bg-white">
              <img
                src={`data:image/png;base64,${b64}`}
                alt={`Figure ${i + 1} rendered by the demo code`}
                className="mx-auto block h-auto max-w-full"
              />
              <figcaption className="flex items-center justify-between gap-2 border-t border-border bg-muted/40 px-3 py-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Figure {i + 1} — rendered by matplotlib in your browser
                </span>
                <a
                  href={`data:image/png;base64,${b64}`}
                  download={`dataverse-figure-${i + 1}.png`}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  PNG
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

function PlotDemoCard({ block }: { block: Extract<MplBlock, { kind: "plotDemo" }> }) {
  return (
    <section className="overflow-hidden rounded-xl border border-teal-200 bg-card dark:border-teal-900/60">
      <header className="border-b border-teal-100 bg-teal-50/60 px-5 py-3.5 dark:border-teal-900/60 dark:bg-teal-950/30">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400">
            Live figure demo
          </span>
        </div>
        <h4 className="mt-1 text-base font-bold text-foreground">{block.title}</h4>
      </header>
      <div className="space-y-4 px-5 py-4">
        <div className="overflow-hidden rounded-lg border border-editor-border bg-editor-bg">
          <div className="flex items-center justify-between border-b border-editor-border bg-editor-chrome px-3 py-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-editor-ink/60">Demo code</span>
            <CopyButton text={block.code} className="text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
          </div>
          <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-editor-ink">{block.code.trimEnd()}</pre>
        </div>
        <DemoFigureRunner code={block.code} />
        <div className="rounded-lg border border-teal-200 bg-teal-50/50 px-4 py-3 dark:border-teal-900/60 dark:bg-teal-950/20">
          <p className="text-sm leading-relaxed text-foreground/90">
            <span className="font-bold text-teal-800 dark:text-teal-300">Look at the figure: </span>
            <InlineText text={block.figureNote} />
          </p>
          {block.caption && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              <InlineText text={block.caption} />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// animDemo — a real FuncAnimation whose frames the learner inspects
// ---------------------------------------------------------------------------

function AnimDemoRunner({ code }: { code: string }) {
  const { run, loadingEngine, running, engineError } = usePyodide();
  const [frames, setFrames] = useState<{
    images: string[];
    labels?: (string | null)[] | null;
    title?: string | null;
  } | null>(null);
  const [stdout, setStdout] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ranOnce, setRanOnce] = useState(false);
  const busy = running || loadingEngine;

  const doRun = async () => {
    setFrames(null);
    setStdout("");
    setError(null);
    const r = await run(code, { packages: ["matplotlib"] });
    setFrames(r.frames ?? null);
    setStdout(r.stdout);
    setError(r.error);
    setRanOnce(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void doRun()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : ranOnce ? <RefreshCw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {!ranOnce ? "Run this animation" : "Run again"}
        </button>
        <span className="text-xs text-muted-foreground">
          {!ranOnce
            ? "Executes the real FuncAnimation update loop in your browser"
            : busy
              ? loadingEngine
                ? "Downloading the engine once…"
                : "Running…"
              : frames && frames.images.length > 0
                ? "Frames generated by the animation code — step through them below"
                : "Run finished"}
        </span>
      </div>

      {engineError && (
        <div className="rounded-lg border border-warning-border bg-warning-bg px-4 py-2.5 text-sm font-medium text-warning-text">
          {engineError} Reload the page and try again.
        </div>
      )}
      {error && !engineError && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-4 py-2.5 font-mono text-[13px] text-danger-text">
          {error.replace(/\n$/, "")}
        </pre>
      )}
      {stdout && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border bg-muted/40 px-4 py-2.5 font-mono text-[13px] text-foreground">{stdout.replace(/\n$/, "")}</pre>
      )}

      {frames && frames.images.length > 0 && <AnimationFrameViewer frames={frames} />}
      {ranOnce && (!frames || frames.images.length === 0) && !error && !engineError && (
        <p className="text-sm text-muted-foreground">
          The run finished but produced no frames — the code must fill the
          `__anim_frames__` dict for the frame inspector.
        </p>
      )}
    </div>
  );
}

function AnimDemoCard({ block }: { block: Extract<MplBlock, { kind: "animDemo" }> }) {
  return (
    <section className="overflow-hidden rounded-xl border border-teal-200 bg-card dark:border-teal-900/60">
      <header className="border-b border-teal-100 bg-teal-50/60 px-5 py-3.5 dark:border-teal-900/60 dark:bg-teal-950/30">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400">
            Live animation demo — frame by frame
          </span>
        </div>
        <h4 className="mt-1 text-base font-bold text-foreground">{block.title}</h4>
      </header>
      <div className="space-y-4 px-5 py-4">
        <div className="overflow-hidden rounded-lg border border-editor-border bg-editor-bg">
          <div className="flex items-center justify-between border-b border-editor-border bg-editor-chrome px-3 py-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-editor-ink/60">Animation code</span>
            <CopyButton text={block.code} className="text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
          </div>
          <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-editor-ink">{block.code.trimEnd()}</pre>
        </div>
        <AnimDemoRunner code={block.code} />
        <div className="rounded-lg border border-teal-200 bg-teal-50/50 px-4 py-3 dark:border-teal-900/60 dark:bg-teal-950/20">
          <p className="text-sm leading-relaxed text-foreground/90">
            <span className="font-bold text-teal-800 dark:text-teal-300">Step through the frames: </span>
            <InlineText text={block.figureNote} />
          </p>
          {block.caption && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              <InlineText text={block.caption} />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// interactDemo — a real interactive session: the learner's clicks drive
// the learner's own mpl_connect callbacks and widgets (Part N)
// ---------------------------------------------------------------------------

function InteractDemoRunner({ code }: { code: string }) {
  const { run, interact, loadingEngine, running, engineError } = usePyodide();
  const [session, setSession] = useState<{
    session: number;
    sliders: { id: string; label: string; min: number; max: number; init: number; step?: number }[];
    buttons: { id: string; label: string }[];
    images: string[];
  } | null>(null);
  const [stdout, setStdout] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ranOnce, setRanOnce] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const busy = running || loadingEngine;

  const doRun = async () => {
    setSession(null);
    setStdout("");
    setError(null);
    setActionError(null);
    const r = await run(code, { packages: ["matplotlib"] });
    setStdout(r.stdout);
    setError(r.error);
    if (r.interact && r.interact.images.length > 0) {
      setSession(r.interact);
    } else if (!r.error) {
      setError(
        "The run finished but left no interactive session — the code must " +
          "leave the `__dv_interact__` dict (with its Slider/Button objects) " +
          "for the interactive controls to appear."
      );
    }
    setRanOnce(true);
  };

  const onAction = async (action: Parameters<typeof interact>[1]) => {
    if (!session) {
      return { stdout: "", stderr: "", error: "No live session.", ok: false };
    }
    const r = await interact(session.session, action);
    setActionError(r.error);
    return r;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void doRun()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-800 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : ranOnce ? <RefreshCw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {!ranOnce ? "Run and interact" : "Run again"}
        </button>
        <span className="text-xs text-muted-foreground">
          {!ranOnce
            ? "Builds the real figure and widgets in your browser's Python engine"
            : busy
              ? loadingEngine
                ? "Downloading the engine once…"
                : "Running…"
              : session
                ? "Session live — click the figure, move the sliders, press the buttons"
                : "Run finished"}
        </span>
      </div>

      {engineError && (
        <div className="rounded-lg border border-warning-border bg-warning-bg px-4 py-2.5 text-sm font-medium text-warning-text">
          {engineError} Reload the page and try again.
        </div>
      )}
      {error && !engineError && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-4 py-2.5 font-mono text-[13px] text-danger-text">
          {error.replace(/\n$/, "")}
        </pre>
      )}
      {stdout && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border bg-muted/40 px-4 py-2.5 font-mono text-[13px] text-foreground">{stdout.replace(/\n$/, "")}</pre>
      )}

      {session && (
        <InteractFigure
          key={session.session}
          session={session}
          onAction={(a) => onAction(a)}
        />
      )}
      {ranOnce && !session && !error && !engineError && (
        <p className="text-sm text-muted-foreground">
          The run finished but produced no interactive session.
        </p>
      )}
      {actionError && (
        <pre className="whitespace-pre-wrap break-words rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-4 py-2.5 font-mono text-[13px] text-danger-text">
          {actionError.replace(/\n$/, "")}
        </pre>
      )}
    </div>
  );
}

function InteractDemoCard({ block }: { block: Extract<MplBlock, { kind: "interactDemo" }> }) {
  return (
    <section className="overflow-hidden rounded-xl border border-amber-200 bg-card dark:border-amber-900/60">
      <header className="border-b border-amber-100 bg-amber-50/60 px-5 py-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            Live interactive demo — you drive it
          </span>
        </div>
        <h4 className="mt-1 text-base font-bold text-foreground">{block.title}</h4>
      </header>
      <div className="space-y-4 px-5 py-4">
        <div className="overflow-hidden rounded-lg border border-editor-border bg-editor-bg">
          <div className="flex items-center justify-between border-b border-editor-border bg-editor-chrome px-3 py-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-editor-ink/60">Interactive program</span>
            <CopyButton text={block.code} className="text-editor-ink/60 hover:bg-editor-chrome hover:text-editor-ink" />
          </div>
          <pre tabIndex={0} className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-editor-ink">{block.code.trimEnd()}</pre>
        </div>
        <InteractDemoRunner code={block.code} />
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/20">
          <p className="text-sm leading-relaxed text-foreground/90">
            <span className="font-bold text-amber-800 dark:text-amber-300">Your turn: </span>
            <InlineText text={block.figureNote} />
          </p>
          {block.caption && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              <InlineText text={block.caption} />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// plotViz — interactive structure visualizations
// ---------------------------------------------------------------------------

function PlotVizCard({ block }: { block: Extract<MplBlock, { kind: "plotViz" }> }) {
  return (
    <section className="overflow-hidden rounded-xl border border-violet-200 bg-card dark:border-violet-900/60">
      <header className="border-b border-violet-100 bg-violet-50/60 px-5 py-3.5 dark:border-violet-900/60 dark:bg-violet-950/30">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-400">
            Interactive — click and experiment
          </span>
        </div>
        <h4 className="mt-1 text-base font-bold text-foreground">{block.title}</h4>
      </header>
      <div className="px-5 py-4">
        <PlotViz block={block} />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// dispatcher
// ---------------------------------------------------------------------------

export function MplBlockView({ block, anchorId }: { block: MplBlock; anchorId?: string }) {
  switch (block.kind) {
    case "plotDoc":
      return <PlotDocCard block={block} />;
    case "plotDemo":
      return <PlotDemoCard block={block} />;
    case "animDemo":
      return <AnimDemoCard block={block} />;
    case "interactDemo":
      return <InteractDemoCard block={block} />;
    case "plotViz":
      return <PlotVizCard block={block} />;
    case "tryIt":
      return <MplTryItBlock block={block} />;
    default:
      return <BlockView block={block} anchorId={anchorId} playgroundProps={MPL_PLAYGROUND_PROPS} />;
  }
}

export function MplBlocksList({ blocks }: { blocks: MplBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, i) => (
        <MplBlockView key={i} block={block} anchorId={block.kind === "heading" ? `blk-${i}` : undefined} />
      ))}
    </div>
  );
}
