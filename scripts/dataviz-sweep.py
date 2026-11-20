#!/usr/bin/env python3
"""
dataviz style sweep — migrate the Data Visualization school's views from raw
palette classes onto the platform's semantic tokens.

School identity: Data Analysis school = --dv-viz-10 (teal), theme-aware.
Warm categorical accent = gold ramp. Code panels = editor tokens.
Quiz/callout feedback = danger/warning semantic tokens.

Every pair is asserted: the script fails loudly if a pattern is missing or
matches an unexpected number of times.
"""
import sys
from pathlib import Path

ROOT = Path("/home/z/my-project/src/components")

# (file, [(old, new, expected_count)])
PLAN = {
    "dataviz/home.tsx": [
        ('  A: "bg-teal-700",\n  B: "bg-orange-700",\n  C: "bg-violet-700",\n  D: "bg-cyan-800",\n  E: "bg-emerald-800",',
         '  A: "bg-viz-10",\n  B: "bg-gold-600",\n  C: "bg-viz-2",\n  D: "bg-viz-5",\n  E: "bg-viz-9",', 1),
        ("text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300",
         "text-[11px] font-bold uppercase tracking-[0.18em] text-viz-10", 1),
        ("rounded-full bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800",
         "rounded-full bg-viz-10 px-5 py-2.5 text-sm font-semibold text-ink-inverse shadow-e1 transition-colors hover:bg-viz-10/85", 1),
        ("border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-teal-600 hover:text-teal-700 dark:text-teal-300",
         "border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:border-viz-10 hover:text-viz-10", 1),
        ("shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md",
         "shadow-e1 transition-all hover:-translate-y-0.5 hover:border-viz-10/60 hover:shadow-e2", 1),
        ('PART_ACCENTS[part.letter] ?? "bg-slate-600"',
         'PART_ACCENTS[part.letter] ?? "bg-ink-3"', 1),
        ("group-hover:text-teal-700 dark:text-teal-300 dark:text-teal-300",
         "group-hover:text-viz-10", 1),
        ("text-xs font-semibold text-teal-700 dark:text-teal-300",
         "text-xs font-semibold text-viz-10", 1),
        ("rounded-xl border border-teal-200 bg-teal-500/10/60 p-5",
         "rounded-xl border border-viz-10/40 bg-viz-10/10 p-5", 1),
        ("h-5 w-5 text-teal-700 dark:text-teal-300",
         "h-5 w-5 text-viz-10", 1),
        ("rounded-xl border border-orange-200 bg-orange-50/60 p-5",
         "rounded-xl border border-warning-border bg-warning-bg/60 p-5", 1),
        ("h-5 w-5 text-orange-700",
         "h-5 w-5 text-gold-600", 1),
    ],
    "dataviz/lesson.tsx": [
        # inline code chip
        ("font-mono text-[0.85em] text-teal-700 dark:text-teal-300 dark:text-teal-300",
         "font-mono text-[0.85em] text-viz-10", 1),
        # callout tone
        ('accent === "teal" ? "border-teal-200 bg-teal-500/10/50" : "border-orange-200 bg-orange-50/50",',
         'accent === "teal" ? "border-viz-10/40 bg-viz-10/10" : "border-warning-border bg-warning-bg/50",', 1),
        ('accent === "teal" ? "text-teal-700 dark:text-teal-300" : "text-orange-600"',
         'accent === "teal" ? "text-viz-10" : "text-gold-600"', 1),
        # quiz options (two identical sites)
        ("hover:border-teal-500 hover:bg-surface",
         "hover:border-viz-10/60 hover:bg-surface", 1),
        ("hover:border-teal-500",
         "hover:border-viz-10/60", 1),
        ("border-red-400 bg-red-50 text-red-900",
         "border-danger-text bg-danger-bg text-danger-text", 2),
        # code example panel (slate)
        ("rounded-xl border border-slate-800 bg-slate-900 shadow-md",
         "rounded-xl border border-editor-border bg-editor-bg shadow-e2", 1),
        ("border-b border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300",
         "border-b border-editor-border px-4 py-2 text-xs font-semibold text-editor-ink/70", 1),
        ("h-2.5 w-2.5 rounded-full bg-red-400/80",
         "h-2.5 w-2.5 rounded-full bg-editor-err/80", 1),
        ("px-4 py-3.5 text-[12.5px] leading-relaxed text-slate-100",
         "px-4 py-3.5 text-[12.5px] leading-relaxed text-editor-ink", 1),
        ("border-t border-slate-700 bg-slate-800/60 px-4 py-2.5 text-xs leading-relaxed text-slate-300",
         "border-t border-editor-border bg-editor-chrome/60 px-4 py-2.5 text-xs leading-relaxed text-editor-ink/70", 1),
        ("font-semibold text-teal-300",
         "font-semibold text-editor-ok", 1),
        ("font-semibold text-orange-300",
         "font-semibold text-editor-warn", 1),
        # term blocks
        ("border-l-4 border-teal-600 pl-3",
         "border-l-4 border-viz-10 pl-3", 1),
        ("mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500",
         "mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-text", 1),
        ("border-l-4 border-teal-600 bg-teal-500/10/50 px-4 py-3",
         "border-l-4 border-viz-10 bg-viz-10/10 px-4 py-3", 1),
        ("font-serif text-base font-semibold text-teal-800 dark:text-teal-200",
         "font-serif text-base font-semibold text-viz-10", 1),
        # warning callout map
        ('cls: "border-red-200 bg-red-50/70 text-red-800"',
         'cls: "border-danger-border bg-danger-bg/70 text-danger-text"', 1),
        # table rows
        ("border-b border-slate-100 last:border-b-0",
         "border-b border-border-subtle last:border-b-0", 1),
        ("border-t border-slate-100 px-3.5",
         "border-t border-border-subtle px-3.5", 1),
        # takeaway box
        ("border-2 border-teal-100 bg-teal-500/10/40 p-5",
         "border-2 border-viz-10/30 bg-viz-10/10 p-5", 1),
        ("text-sm font-bold text-teal-800 dark:text-teal-200",
         "text-sm font-bold text-viz-10", 1),
        ("h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600",
         "h-1.5 w-1.5 shrink-0 rounded-full bg-viz-10", 1),
        # nav + footer links
        ("h-4 w-4 text-teal-700 dark:text-teal-300",
         "h-4 w-4 text-viz-10", 1),
        ("text-sm font-semibold text-teal-700 dark:text-teal-300",
         "text-sm font-semibold text-viz-10", 1),
        ("hover:text-teal-700 dark:text-teal-300",
         "hover:text-viz-10", 2),
        ("text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300",
         "text-[11px] font-bold uppercase tracking-wider text-viz-10", 1),
        ("rounded bg-teal-500/10 px-2 py-0.5",
         "rounded bg-viz-10/10 px-2 py-0.5", 1),
        ("text-teal-600 dark:text-teal-300",
         "text-viz-10", 1),
        ("rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800",
         "rounded-full bg-viz-10 px-4 py-1.5 text-xs font-semibold text-ink-inverse hover:bg-viz-10/85", 1),
    ],
    "dataviz/part.tsx": [
        ("hover:text-teal-700 dark:text-teal-300",
         "hover:text-viz-10", 1),
        ("text-5xl font-bold text-teal-700 dark:text-teal-300/25",
         "text-5xl font-bold text-viz-10 dark:text-viz-10/25", 1),
        ('tab === t ? "bg-teal-700 text-white" : "bg-surface-inset text-ink-2 hover:bg-slate-200"',
         'tab === t ? "bg-viz-10 text-ink-inverse" : "bg-surface-inset text-ink-2 hover:bg-surface-inset"', 1),
        ("text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300",
         "text-[11px] font-bold uppercase tracking-wider text-viz-10", 1),
        ("divide-y divide-slate-100",
         "divide-y divide-border-subtle", 1),
        ("group-hover:text-teal-700 dark:text-teal-300",
         "group-hover:text-viz-10", 1),
        ("text-[11px] font-bold uppercase tracking-wider text-orange-600",
         "text-[11px] font-bold uppercase tracking-wider text-gold-600", 1),
        ("text-teal-600 dark:text-teal-300",
         "text-viz-10", 1),
    ],
    "dataviz/Playground.tsx": [
        ("focus:border-teal-500 focus:outline-none",
         "focus:border-ring focus:outline-none", 1),
        ("border-teal-600 bg-teal-500/10 text-teal-700 dark:text-teal-300 dark:text-teal-300",
         "border-viz-10 bg-viz-10/10 text-viz-10", 1),
        ("accent-teal-600",
         "accent-viz-10", 6),
        ('cfg.palette === p ? "border-teal-600 bg-teal-500/10" : "border-border-subtle hover:border-border"',
         'cfg.palette === p ? "border-viz-10 bg-viz-10/10" : "border-border-subtle hover:border-border"', 1),
        ("text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300",
         "text-[11px] font-bold uppercase tracking-[0.18em] text-viz-10", 1),
        ('mode === m ? "bg-teal-700 text-white" : "bg-surface-inset text-ink-2 hover:bg-slate-200"',
         'mode === m ? "bg-viz-10 text-ink-inverse" : "bg-surface-inset text-ink-2 hover:bg-surface-inset"', 1),
        ("hover:border-teal-500 hover:text-teal-700 dark:text-teal-300",
         "hover:border-viz-10/60 hover:text-viz-10", 1),
        ("text-xs text-red-600",
         "text-xs text-danger-text", 1),
        ("text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300",
         "text-[11px] font-bold uppercase tracking-wider text-viz-10", 1),
        ("text-[11px] font-bold uppercase tracking-wider text-orange-600",
         "text-[11px] font-bold uppercase tracking-wider text-gold-600", 1),
        ("text-xs font-semibold text-teal-700 dark:text-teal-300",
         "text-xs font-semibold text-viz-10", 1),
        ("border-border-subtle hover:border-teal-500 hover:bg-teal-500/10/50",
         "border-border-subtle hover:border-viz-10/60 hover:bg-viz-10/10", 1),
        ("border-red-400 bg-red-50 text-red-900",
         "border-danger-text bg-danger-bg text-danger-text", 1),
        ("rounded-full bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-800",
         "rounded-full bg-viz-10 px-4 py-1.5 text-xs font-semibold text-ink-inverse hover:bg-viz-10/85", 1),
    ],
    "numpy/blocks.tsx": [
        ("text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400",
         "text-xs font-bold uppercase tracking-wide text-warning-text", 1),
        ("border border-amber-200/70 bg-amber-50/40 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/20",
         "border border-warning-border/70 bg-warning-bg/40 p-3.5", 1),
    ],
}

failed = False
for rel, pairs in PLAN.items():
    path = ROOT / rel
    text = path.read_text()
    for old, new, expected in pairs:
        count = text.count(old)
        if count != expected:
            print(f"MISMATCH {rel}: expected {expected}, found {count}\n  pattern: {old[:90]}")
            failed = True
            continue
        text = text.replace(old, new)
    path.write_text(text)
    print(f"OK {rel} — {len(pairs)} patterns")

sys.exit(1 if failed else 0)
