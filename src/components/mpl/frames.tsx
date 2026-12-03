"use client";

/**
 * AnimationFrameViewer — the honest animation frame inspector (Part M).
 *
 * Shows the frame sequence a real FuncAnimation generated: one base64 PNG
 * per frame, produced by the same drawing steps `Animation.save()` uses.
 * Learners step through frames with buttons or the slider; each frame
 * carries its label (frame number, data value, current statistic).
 *
 * Honesty rules baked into the UI:
 *   - never called a "video" or "playing" animation — this is a frame
 *     inspector; frames advance only when the learner moves them
 *   - no auto-play, no timer, no fake progress
 *   - the label under each frame comes from the Python run itself
 */
import { useCallback, useState } from "react";
import { ChevronLeft, ChevronRight, Film } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FrameViewerFrames {
  images: string[];
  labels?: (string | null)[] | null;
  title?: string | null;
}

export function AnimationFrameViewer({
  frames,
  note,
}: {
  frames: FrameViewerFrames;
  /** Extra context line (from the block's figureNote). */
  note?: string;
}) {
  const total = frames.images.length;
  const [index, setIndex] = useState(0);
  // A new frame sequence (a rerun) always restarts at frame 0 — the
  // viewer must never show a stale index past the new end. This uses
  // React's documented "adjust state during render" pattern instead of
  // an effect.
  const [prevFrames, setPrevFrames] = useState(frames);
  if (prevFrames !== frames) {
    setPrevFrames(frames);
    setIndex(0);
  }
  const safeIndex = Math.min(index, Math.max(0, total - 1));

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIndex((i) => Math.min(total - 1, i + 1)), [total]);

  // Keyboard stepping when the viewer has focus.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  const label = frames.labels?.[safeIndex] ?? `frame ${safeIndex + 1} of ${total}`;

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="overflow-hidden rounded-xl border border-teal-200 bg-card outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 dark:border-teal-900/60"
      aria-label={`Animation frame inspector: ${frames.title ?? "frame sequence"}`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-teal-100 bg-teal-50/60 px-4 py-2.5 dark:border-teal-900/60 dark:bg-teal-950/30">
        <Film className="h-4 w-4 text-teal-700 dark:text-teal-300" />
        <span className="text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400">
          Frame inspector
        </span>
        {frames.title && (
          <span className="text-sm font-semibold text-foreground">{frames.title}</span>
        )}
        <span className="ml-auto text-[11px] font-medium text-muted-foreground">
          {total} frame{total === 1 ? "" : "s"} — stepped by you, not auto-playing
        </span>
      </div>

      <div className="px-4 py-4">
        <figure className="overflow-hidden rounded-lg border border-border bg-white">
          <img
            src={`data:image/png;base64,${frames.images[safeIndex]}`}
            alt={`Animation frame ${safeIndex + 1} of ${total}: ${label}`}
            className="mx-auto block h-auto max-w-full"
          />
          <figcaption className="border-t border-border bg-muted/40 px-3 py-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-[12.5px] font-semibold text-foreground">
                Frame {safeIndex + 1} / {total}
              </span>
              <span className="font-mono text-[12px] text-muted-foreground">{label}</span>
            </div>
          </figcaption>
        </figure>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              disabled={safeIndex === 0}
              aria-label="Previous frame"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              disabled={safeIndex >= total - 1}
              aria-label="Next frame"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-background text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, total - 1)}
            value={safeIndex}
            onChange={(e) => setIndex(Number(e.target.value))}
            aria-label={`Frame selector, frame ${safeIndex + 1} of ${total}`}
            className={cn("h-2 min-w-[10rem] flex-1 cursor-pointer accent-teal-600")}
          />
          <span className="text-[11px] text-muted-foreground">
            use the slider or arrow keys
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-foreground/90">
          {note ??
            "Each picture is one frame your FuncAnimation update function actually drew — generated by the same drawing steps `anim.save()` uses. Stepping through them is how a headless (browser) environment inspects an animation: no writer, no video, no continuous playback."}
        </p>
      </div>
    </div>
  );
}
