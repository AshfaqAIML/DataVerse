"use client";

/**
 * mathkit/mathtex.tsx — mathematical notation for the MathKit labs.
 *
 * A thin KaTeX wrapper (the platform already ships katex for lessons) plus
 * FormulaBar: the live equation chip every lab shows above its plot, with
 * current parameter values substituted in — typeset, not approximated with
 * plain text.
 */

import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";

export function MathTex({
  tex,
  display = false,
  className,
}: {
  tex: string;
  display?: boolean;
  className?: string;
}) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        output: "html",
      }),
    [tex, display],
  );
  return (
    <span
      className={cn(display ? "mathkit-display" : "mathkit-tex", className)}
      // KaTeX output is generated locally from trusted strings we author
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * FormulaBar — the lab's live equation. `tex` is re-rendered on every
 * parameter change with the current values substituted (e.g.
 * "y = 2x - 3"), so the mathematics and the slider state can never
 * disagree.
 */
export function FormulaBar({
  tex,
  note,
  tone,
  className,
}: {
  tex: string;
  /** a short honest annotation next to the formula (plain text) */
  note?: string;
  tone?: string;
  className?: string;
}) {
  const color = tone ?? "var(--dv-viz-2)";
  return (
    <div
      className={cn(
        "mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-4 py-2.5",
        className,
      )}
      style={{
        borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
        background: `color-mix(in srgb, ${color} 7%, transparent)`,
      }}
    >
      <MathTex tex={tex} className="text-[15px]" />
      {note && <span className="text-[12px] font-medium text-ink-3">{note}</span>}
    </div>
  );
}
