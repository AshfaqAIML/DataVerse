"use client";

/**
 * mathkit/controls.tsx — the interaction vocabulary of every MathKit lab.
 *
 * ParamRow couples a slider with a real numerical input (typed or nudged
 * with stepper buttons) so students can explore continuously AND land on
 * exact values. Seg is the segmented mode switch. Verdict is the computed
 * conclusion chip ("two real roots", "reject H₀") — always produced from
 * the actual math, never hard-coded.
 */

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { MathTex } from "./mathtex";
import { fmt } from "../graphkit/tokens";

// ---------------------------------------------------------------------------
// ParamRow — slider + numeric input, synchronized
// ---------------------------------------------------------------------------

export function ParamRow({
  label,
  tex,
  value,
  min,
  max,
  step,
  onChange,
  digits = 2,
  accent = "accent-viz-2",
}: {
  label: string;
  /** KaTeX symbol for the parameter, e.g. "a" or "\\sigma" */
  tex?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  digits?: number;
  accent?: string;
}) {
  const set = (v: number) => {
    const clamped = Math.min(max, Math.max(min, v));
    // snap to the step grid to avoid float drift
    const snapped = Math.round(clamped / step) * step;
    onChange(Number(snapped.toFixed(6)));
  };
  return (
    <label className="flex min-w-0 items-center gap-3 text-xs font-medium text-ink-2">
      <span className="flex w-24 shrink-0 items-center gap-1.5 text-ink-3">
        {tex && <MathTex tex={tex} className="text-[13px] text-ink" />}
        <span className="truncate">{label}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={`${label} slider`}
        onChange={(e) => set(Number(e.target.value))}
        className={cn("h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-surface-inset", accent)}
      />
      <span className="flex shrink-0 items-stretch overflow-hidden rounded-lg border border-border-subtle bg-surface">
        <button
          type="button"
          aria-label={`decrease ${label}`}
          onClick={() => set(value - step)}
          className="grid w-6 place-items-center text-[13px] font-semibold text-ink-3 hover:bg-surface-inset hover:text-ink"
        >
          −
        </button>
        <input
          type="number"
          value={Number(value.toFixed(digits + 2))}
          min={min}
          max={max}
          step={step}
          aria-label={`${label} value`}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) set(v);
          }}
          className="w-16 border-x border-border-subtle bg-transparent px-1 py-1 text-center font-mono text-[11px] tabular text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`increase ${label}`}
          onClick={() => set(value + step)}
          className="grid w-6 place-items-center text-[13px] font-semibold text-ink-3 hover:bg-surface-inset hover:text-ink"
        >
          +
        </button>
      </span>
    </label>
  );
}

/** Vertical stack of ParamRows — one per line so the slider + stepper
 *  always have room (two-up grids squeezed them illegibly). */
export function ParamGrid({ children }: { children: ReactNode }) {
  return <div className="mb-3 grid gap-y-2.5">{children}</div>;
}

// ---------------------------------------------------------------------------
// Seg — segmented mode control
// ---------------------------------------------------------------------------

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: Array<{ value: T; label: string; title?: string }>;
  onChange: (v: T) => void;
  /** accessible group name */
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-lg bg-surface-inset p-1", className)} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          title={o.title}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors",
            value === o.value ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A toggle chip (overlay switches). */
export function Chip({
  active,
  onClick,
  children,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: string;
}) {
  const color = tone ?? "var(--dv-viz-2)";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn("rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors", active ? "" : "border-border-subtle bg-surface text-ink-3 hover:text-ink")}
      style={active ? { borderColor: `color-mix(in srgb, ${color} 45%, transparent)`, background: `color-mix(in srgb, ${color} 12%, transparent)`, color } : undefined}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Verdict — a computed conclusion chip
// ---------------------------------------------------------------------------

export function Verdict({
  tone = "info",
  children,
  tex,
}: {
  tone?: "info" | "good" | "warn" | "bad";
  children?: ReactNode;
  tex?: string;
}) {
  const palette = {
    info: { border: "var(--dv-info-border)", bg: "var(--dv-info-bg)", fg: "var(--dv-info-text)" },
    good: { border: "var(--dv-success-border)", bg: "var(--dv-success-bg)", fg: "var(--dv-success-text)" },
    warn: { border: "var(--dv-warning-border)", bg: "var(--dv-warning-bg)", fg: "var(--dv-warning-text)" },
    bad: { border: "var(--dv-danger-border)", bg: "var(--dv-danger-bg)", fg: "var(--dv-danger-text)" },
  }[tone];
  return (
    <span
      className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12px] font-semibold"
      style={{ borderColor: palette.border, background: palette.bg, color: palette.fg }}
    >
      {tex && <MathTex tex={tex} className="text-[13px]" />}
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// shared numerics
// ---------------------------------------------------------------------------

/** Format a value for a readout with a KaTeX-friendly minus sign. */
export function nfmt(v: number, digits = 2): string {
  return fmt(v, digits).replace("-", "−");
}

/** Signed fixed-decimal, e.g. "+2.4 / −1.1". */
export function signed(v: number, digits = 2): string {
  if (Math.abs(v) < 0.5 * 10 ** -digits) return "0";
  return (v > 0 ? "+" : "−") + Math.abs(v).toFixed(digits);
}
