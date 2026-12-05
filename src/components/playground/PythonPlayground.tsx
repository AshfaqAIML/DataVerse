"use client";

/**
 * PythonPlayground — the in-browser Python editor.
 *
 * Used in three places:
 *   - standalone (the course's Playground page)
 *   - embedded in lessons ("Try it" blocks)
 *   - embedded in exercises and projects (with an optional Check button
 *     that compares the learner's output against the verified expected
 *     output)
 *
 * The editor is deliberately simple (a well-behaved textarea with
 * auto-indent and tab-to-spaces) so nothing distracts from the code —
 * this is a learning playground, not a production IDE.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Download, Loader2, Play, RotateCcw, Terminal, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePyodide, type RunResult, type InteractAction, type InteractResult, type InteractSession } from "./usePyodide";
import { AnimationFrameViewer } from "@/components/mpl/frames";
import { InteractFigure } from "@/components/mpl/interactive";

export interface PlaygroundResult extends RunResult {
  /** Present only when checking against an expected output. */
  checked?: { passed: boolean; expected: string; actual: string };
}

interface PythonPlaygroundProps {
  initialCode: string;
  /** When provided, a Check button compares normalized output. */
  expectedOutput?: string;
  /** Editor height class, e.g. "h-40" or "h-[420px]". */
  editorHeight?: string;
  /** Persisted label for the reset source. */
  compact?: boolean;
  /** Extra vendored packages to install before running (e.g. ["numpy"]). */
  packages?: string[];
  /** Label shown in the header ("Python playground" / "NumPy playground"). */
  engineLabel?: string;
  /** Note shown while the engine downloads on the first run. */
  firstLoadNote?: string;
  /** Standalone playground pages set this to warm the engine the moment
   * the page opens (the download overlaps with reading/typing). Embedded
   * lesson playgrounds leave it off — a Run click is the honest trigger
   * there, since not every reader will run the code. */
  preloadOnMount?: boolean;
  onResult?: (result: PlaygroundResult) => void;
}

function normalize(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();
}

export function PythonPlayground({
  initialCode,
  expectedOutput,
  editorHeight = "h-40",
  compact = false,
  packages,
  engineLabel,
  firstLoadNote,
  preloadOnMount,
  onResult,
}: PythonPlaygroundProps) {
  const { run, interact, preload, loadingEngine, running, engineError } = usePyodide();
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [interactSession, setInteractSession] = useState<InteractSession | null>(null);
  const [ranOnce, setRanOnce] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busy = running || loadingEngine;

  // Standalone pages: start the engine download immediately so the first
  // Run is fast. Safe on repeat visits — the worker answers instantly when
  // warm and the browser has the files cached.
  useEffect(() => {
    if (preloadOnMount) void preload(packages);
  }, [preloadOnMount, packages, preload]);

  const reset = useCallback(() => {
    setCode(initialCode);
    setResult(null);
    setInteractSession(null);
    setRanOnce(false);
  }, [initialCode]);

  const doRun = useCallback(async () => {
    const r = await run(code, { packages });
    const out: PlaygroundResult = r;
    setResult(out);
    setInteractSession(r.interact ?? null);
    setRanOnce(true);
    onResult?.(out);
  }, [code, run, onResult, packages]);

  const doCheck = useCallback(async () => {
    const r = await run(code, { packages });
    const actual = normalize(r.stdout);
    const expected = normalize(expectedOutput ?? "");
    const passed = r.ok && actual === expected;
    const out: PlaygroundResult = {
      ...r,
      checked: { passed, expected: expectedOutput ?? "", actual: r.stdout },
    };
    setResult(out);
    setInteractSession(r.interact ?? null);
    setRanOnce(true);
    onResult?.(out);
  }, [code, run, expectedOutput, onResult, packages]);

  const onInteractAction = useCallback(
    async (action: InteractAction): Promise<InteractResult> => {
      if (!interactSession) {
        return { stdout: "", stderr: "", error: "No live session.", ok: false };
      }
      return interact(interactSession.session, action);
    },
    [interactSession, interact],
  );

  // Keyboard: Cmd/Ctrl+Enter runs.
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!busy) void doRun();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + "    " + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4;
      });
      return;
    }
    if (e.key === "Enter") {
      // Auto-indent: keep the previous line's indentation; add one level
      // after a line that ends with ":" (block opener).
      const el = e.currentTarget;
      const start = el.selectionStart;
      const before = code.slice(0, start);
      const lineStart = before.lastIndexOf("\n") + 1;
      const line = before.slice(lineStart);
      const indent = (line.match(/^[ \t]*/) ?? [""])[0];
      const extra = /:\s*$/.test(line) ? "    " : "";
      e.preventDefault();
      const insert = "\n" + indent + extra;
      const next = before + insert + code.slice(el.selectionEnd);
      setCode(next);
      requestAnimationFrame(() => {
        const pos = start + insert.length;
        el.selectionStart = el.selectionEnd = pos;
      });
    }
  };

  const outputBody = useMemo(() => {
    if (!ranOnce) return null;
    const parts: React.ReactNode[] = [];
    if (result?.checked) {
      parts.push(
        <div
          key="check"
          className={cn(
            "flex items-start gap-2 rounded-md border px-3 py-2 text-sm font-medium",
            result.checked.passed
              ? "border-success-border bg-success-bg text-success-text"
              : "border-warning-border bg-warning-bg text-warning-text"
          )}
        >
          {result.checked.passed ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            {result.checked.passed ? (
              <span>Output matches — solved!</span>
            ) : (
              <span>Output does not match yet. Compare carefully, line by line:</span>
            )}
            {!result.checked.passed && (
              <pre className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">
                <span className="opacity-60">Expected:</span>
                {"\n"}
                {result.checked.expected}
                {"\n\n"}
                <span className="opacity-60">Your output:</span>
                {"\n"}
                {result.checked.actual || "(no output)"}
              </pre>
            )}
          </div>
        </div>
      );
    }
    if (result?.stdout) {
      parts.push(
        <pre key="stdout" className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed">
          {result.stdout.replace(/\n$/, "")}
        </pre>
      );
    }
    if (result?.frames && result.frames.images.length > 0) {
      parts.push(
        <AnimationFrameViewer key="animframes" frames={result.frames} />
      );
    }
    if (result?.error) {
      parts.push(
        <pre
          key="error"
          className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-danger-text"
        >
          {result.error.replace(/\n$/, "")}
        </pre>
      );
    }
    if (interactSession) {
      // A live interactive session (Part N): the figures and widgets stay
      // alive in the engine — clicks/sliders/buttons route into the real
      // Matplotlib event system, replacing the static image list.
      parts.push(
        <InteractFigure
          key={`interact-${interactSession.session}`}
          session={interactSession}
          onAction={onInteractAction}
        />
      );
    }
    if (
      !result?.stdout &&
      !result?.error &&
      !(result?.images && result.images.length > 0) &&
      !(result?.frames && result.frames.images.length > 0) &&
      !interactSession
    ) {
      parts.push(
        <p key="empty" className="text-sm text-muted-foreground">
          Program finished with no output. (Nothing was printed — check that you called print().)
        </p>
      );
    }
    if (result?.images && result.images.length > 0 && !interactSession) {
      parts.push(
        <div key="figures" className="space-y-3">
          {result.images.map((b64, i) => (
            <figure key={i} className="overflow-hidden rounded-xl border border-border bg-white">
              <img
                src={`data:image/png;base64,${b64}`}
                alt={`Figure ${i + 1} rendered by your code`}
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
                  <Download className="h-3 w-3" /> PNG
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    }
    return parts;
  }, [ranOnce, result, interactSession, onInteractAction]);

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-e1">
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-3 py-2">
        <Terminal className="h-4 w-4 text-success-text" />
        <span className="mr-auto text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {engineLabel ?? "Python playground"} — runs in your browser
        </span>
        <Button
          type="button"
          size="sm"
          onClick={() => void doRun()}
          disabled={busy}
          className="h-8 bg-success-solid text-white hover:bg-success-solid dark:text-white"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {loadingEngine && !ranOnce ? "Load engine & run" : "Run"}
        </Button>
        {expectedOutput !== undefined && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void doCheck()}
            disabled={busy}
            className="h-8"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Check
          </Button>
        )}
        <Button type="button" size="sm" variant="ghost" onClick={reset} disabled={busy} className="h-8">
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>

      {engineError && (
        <div className="border-t border-warning-border bg-warning-bg px-4 py-2.5 text-sm font-medium text-warning-text">
          <XCircle className="mr-2 inline h-4 w-4 align-[-3px]" />
          {engineError} Press Run to retry (the engine restarts fresh) — your code is kept. If it keeps failing, reload
          the page or check that your connection or browser is not blocking large downloads.
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label="Python code editor"
        className={cn(
          "block w-full resize-y bg-background px-4 py-3 font-mono text-[13px] leading-relaxed text-foreground outline-none",
          compact ? "min-h-24" : "min-h-32",
          editorHeight
        )}
      />

      <div className="border-t bg-muted/20 px-3 py-1.5">
        <p className="text-[11px] text-muted-foreground">
          {loadingEngine && !ranOnce
            ? firstLoadNote ??
              "First run downloads the Python engine once (~13 MB, cached afterwards by your browser)."
            : "Ctrl/Cmd + Enter runs · Tab inserts 4 spaces · Enter auto-indents after a colon"}
        </p>
      </div>

      {ranOnce && (
        <div className="max-h-72 space-y-3 overflow-y-auto border-t px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Output</p>
          {outputBody}
        </div>
      )}
    </div>
  );
}
