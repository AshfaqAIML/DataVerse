"use client";

/**
 * InteractFigure — the honest interactive session panel (Part N).
 *
 * Renders the live Matplotlib figure(s) a learner's program left in the
 * persistent Python engine, plus the browser controls that route genuine
 * input into the REAL Matplotlib machinery:
 *
 *   - a click on the figure becomes a real
 *     MouseEvent("button_press_event", ...)._process() — the same
 *     delivery path a desktop GUI backend uses (mpl_connect callbacks
 *     and pick events fire);
 *   - the HTML range controls feed their value to the actual
 *     matplotlib.widgets.Slider.set_val, which fires on_changed;
 *   - the HTML buttons synthesize a press+release inside the real
 *     Button's axes, which fires on_clicked.
 *
 * Honesty rules baked into the UI:
 *   - the "how this works" line is always visible, so the learner can
 *     tell Matplotlib's event system from DataVerse Academy's browser
 *     bridge controls
 *   - the log shows exactly what each action made the Python callbacks
 *     print — nothing is simulated
 *   - interactions are coalesced: while the engine is busy, only the
 *     latest slider position is delivered when it frees up (no event
 *     flooding, no queues)
 *   - a failed or stale session says so and asks for a rerun
 */
import { useCallback, useRef, useState } from "react";
import { Loader2, MousePointerClick, Radio, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  InteractAction,
  InteractResult,
  InteractSession,
} from "@/components/playground/usePyodide";

const MAX_LOG = 8;

export function InteractFigure({
  session,
  onAction,
  note,
}: {
  session: InteractSession;
  onAction: (action: InteractAction) => Promise<InteractResult>;
  /** Optional extra explanation (from the block's figureNote). */
  note?: string;
}) {
  const [images, setImages] = useState<string[]>(session.images);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // live slider values (what the HTML controls show)
  const [vals, setVals] = useState<Record<string, number>>(() => {
    const v: Record<string, number> = {};
    for (const s of session.sliders) v[s.id] = s.init;
    return v;
  });
  // coalescing: the value waiting to be delivered, and the one in flight
  const pendingVal = useRef<Record<string, number>>({});
  const inFlight = useRef(false);
  const lastSent = useRef<Record<string, number>>({});

  const applyResult = useCallback(
    (label: string, r: InteractResult) => {
      if (r.images && r.images.length > 0) setImages(r.images);
      if (r.stdout && r.stdout.trim()) {
        setLog((l) => [...l, `${label}\n${r.stdout.trim()}`].slice(-MAX_LOG));
      } else {
        setLog((l) => [...l, label].slice(-MAX_LOG));
      }
      setError(r.ok ? null : r.error);
    },
    [],
  );

  /** Deliver a slider value; while busy, remember only the latest one.
   * A drain loop (not recursion): when a delivery finishes, the newest
   * position that arrived meanwhile is delivered next — coalesced, no
   * event flooding, and no self-referencing callback. */
  const sendSlider = useCallback(
    async (id: string, value: number, label: string) => {
      let current = value;
      let currentLabel = label;
      if (inFlight.current) {
        pendingVal.current[id] = current; // latest wins
        return;
      }
      while (true) {
        inFlight.current = true;
        setBusy(true);
        lastSent.current[id] = current;
        const r = await onAction({ type: "slider", id, value: current });
        inFlight.current = false;
        applyResult(currentLabel, r);
        setBusy(false);
        // deliver the newest position that arrived while we were busy
        const queued = pendingVal.current[id];
        delete pendingVal.current[id];
        if (queued === undefined || queued === lastSent.current[id]) return;
        current = queued;
        currentLabel = `> slider (queued) -> ${queued}`;
      }
    },
    [onAction, applyResult],
  );

  const handleSliderInput = (id: string, value: number) => {
    setVals((v) => ({ ...v, [id]: value }));
    const s = session.sliders.find((x) => x.id === id);
    void sendSlider(id, value, `> slider ${s?.label ?? id} -> ${value}`);
  };

  const handleButtonClick = async (id: string, label: string) => {
    if (inFlight.current || busy) return; // one action at a time
    setBusy(true);
    const r = await onAction({ type: "button", id });
    applyResult(`> button ${label}`, r);
    setBusy(false);
  };

  const handleImageClick = async (
    e: React.MouseEvent<HTMLDivElement>,
    image: number,
  ) => {
    if (inFlight.current || busy) return; // one action at a time
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    setBusy(true);
    const r = await onAction({ type: "click", image, x, y });
    applyResult(
      `> click at (${x.toFixed(2)}, ${(1 - y).toFixed(2)}) in figure coords`,
      r,
    );
    setBusy(false);
  };

  return (
    <div
      className="overflow-hidden rounded-xl border border-amber-200 bg-card dark:border-amber-900/60"
      aria-label="Interactive Matplotlib session"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-amber-100 bg-amber-50/60 px-4 py-2.5 dark:border-amber-900/60 dark:bg-amber-950/30">
        <Radio className="h-4 w-4 text-amber-700 dark:text-amber-300" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
          Interactive session — live in the Python engine
        </span>
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-700 dark:text-amber-300" />}
        <span className="ml-auto text-[11px] font-medium text-muted-foreground">
          click the figure · move the sliders · press the buttons
        </span>
      </div>

      <div className="px-4 py-4">
        {/* the live figure(s) — clicks become real Matplotlib mouse events */}
        <div className="space-y-3">
          {images.map((b64, i) => (
            <div
              key={i}
              role="button"
              tabIndex={0}
              onClick={(e) => void handleImageClick(e, i)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  // press at the figure center for keyboard users
                  const fake = {
                    currentTarget: e.currentTarget as unknown as HTMLDivElement,
                    clientX: 0,
                    clientY: 0,
                  };
                  // compute from the element rect (center)
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  const cx = rect.left + rect.width / 2;
                  const cy = rect.top + rect.height / 2;
                  void handleImageClick(
                    { ...fake, clientX: cx, clientY: cy } as React.MouseEvent<HTMLDivElement>,
                    i,
                  );
                }
              }}
              className="group relative cursor-crosshair overflow-hidden rounded-lg border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
              aria-label={`Figure ${i + 1} — click to send a real Matplotlib mouse event`}
            >
              <img
                src={`data:image/png;base64,${b64}`}
                alt={`Figure ${i + 1} rendered by matplotlib in the browser engine`}
                className="mx-auto block h-auto max-w-full select-none pointer-events-none"
                draggable={false}
              />
              <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 rounded-md bg-black/55 px-2 py-1 text-[10.5px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                <MousePointerClick className="h-3 w-3" />
                click = a real Matplotlib event
              </span>
            </div>
          ))}
        </div>

        {/* slider bridges — HTML controls feeding the REAL Slider.set_val */}
        {session.sliders.length > 0 && (
          <div className="mt-4 space-y-3">
            {session.sliders.map((s) => (
              <div key={s.id} className="rounded-lg border bg-muted/30 px-3.5 py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor={`interact-${session.session}-${s.id}`}
                    className="text-sm font-semibold text-foreground"
                  >
                    {s.label}
                  </label>
                  <span className="font-mono text-[13px] font-semibold text-amber-700 dark:text-amber-300">
                    {vals[s.id]}
                  </span>
                </div>
                <input
                  id={`interact-${session.session}-${s.id}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step ?? 0.01}
                  value={vals[s.id]}
                  disabled={busy}
                  onChange={(e) => handleSliderInput(s.id, Number(e.target.value))}
                  aria-label={`Slider ${s.label}`}
                  className="mt-1.5 h-2 w-full cursor-pointer accent-amber-600"
                />
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                  this browser control calls the real matplotlib Slider.set_val — your
                  on_changed callback runs in Python
                </p>
              </div>
            ))}
          </div>
        )}

        {/* button bridges — press+release inside the real Button axes */}
        {session.buttons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {session.buttons.map((b) => (
              <button
                key={b.id}
                type="button"
                disabled={busy}
                onClick={() => void handleButtonClick(b.id, b.label)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/60"
              >
                {b.label === "Reset" ? <RotateCcw className="h-3.5 w-3.5" /> : null}
                {b.label}
              </button>
            ))}
          </div>
        )}

        {/* the interaction log — what the Python callbacks actually printed */}
        {log.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-lg border bg-muted/40">
            <p className="border-b bg-muted/60 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Interaction log — printed by your Python callbacks
            </p>
            <pre className="max-h-44 overflow-y-auto whitespace-pre-wrap break-words px-3.5 py-2.5 font-mono text-[12.5px] leading-relaxed text-foreground">
              {log.join("\n")}
            </pre>
          </div>
        )}

        {error && (
          <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg border border-l-2 border-l-danger-text bg-danger-bg/60 px-3.5 py-2.5 font-mono text-[12.5px] text-danger-text">
            {error}
          </pre>
        )}

        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50/50 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground/85 dark:border-amber-900/60 dark:bg-amber-950/20">
          {note ??
            "How this works: the figure and its widgets are real Matplotlib objects living in the browser's Python engine. Your click is delivered as a genuine matplotlib MouseEvent through the same path a desktop GUI uses, so your mpl_connect callbacks and pick events fire. The range and button controls above are DataVerse Academy's bridge — they set the actual Slider value and press the actual Button, and your Python callbacks do all the work."}
        </p>
      </div>
    </div>
  );
}
