#!/usr/bin/env python3
"""Token-mapping sweep for the dataviz course components.
Maps hardcoded Tailwind slate/white classes onto the DataVerse design tokens
so the course joins the platform theme system (light + dark). Class names
only — no markup or structure changes."""
import re, pathlib

MAP = [
    # backgrounds
    (r"\bbg-white/80\b", "bg-surface/80"),
    (r"\bbg-white\b", "bg-surface"),
    (r"\bbg-slate-50\b", "bg-surface-subtle"),
    (r"\bbg-slate-100\b", "bg-surface-inset"),
    # borders
    (r"\bborder-slate-300\b", "border-border"),
    (r"\bborder-slate-200\b", "border-border-subtle"),
    (r"\bhover:border-slate-300\b", "hover:border-border"),
    (r"\bhover:bg-slate-50\b", "hover:bg-surface-subtle"),
    # text (order matters: longest first)
    (r"\btext-slate-900\b", "text-ink"),
    (r"\btext-slate-700\b", "text-ink-2"),
    (r"\btext-slate-600\b", "text-ink-2"),
    (r"\btext-slate-500\b", "text-ink-3"),
    (r"\btext-slate-400\b", "text-ink-3"),
    # teal accents: keep the hue, add dark-theme companion shades
    (r"\btext-teal-800\b", "text-teal-700 dark:text-teal-300"),
    (r"\btext-teal-700\b", "text-teal-700 dark:text-teal-300"),
    (r"\btext-teal-600\b", "text-teal-600 dark:text-teal-300"),
    (r"\bbg-teal-50\b", "bg-teal-500/10"),
    (r"\btext-teal-900\b", "text-teal-800 dark:text-teal-200"),
]

SVG = [
    ('fill="#64748b"', 'fill="var(--dv-ink-3)"'),
    ('fill="#475569"', 'fill="var(--dv-ink-2)"'),
    ('stroke="#94a3b8"', 'stroke="var(--dv-border-strong)"'),
    ('stroke="#e2e8f0"', 'stroke="var(--dv-border-subtle)"'),
]

FILES = [
    "src/components/dataviz/Playground.tsx",
    "src/components/dataviz/charts.tsx",
    "src/components/dataviz/home.tsx",
    "src/components/dataviz/lesson.tsx",
    "src/components/dataviz/part.tsx",
]

for f in FILES:
    p = pathlib.Path(f)
    t = p.read_text()
    orig = t
    # guard: avoid double-applying dark: variants on already-mapped classes
    t = t.replace("text-teal-700 dark:text-teal-300 dark:text-teal-300", "text-teal-700 dark:text-teal-300")
    for pat, rep in MAP:
        t = re.sub(pat, rep, t)
    for a, b in SVG:
        t = t.replace(a, b)
    if t != orig:
        p.write_text(t)
        n = sum(1 for _ in re.finditer(r"bg-surface|border-border|text-ink|dark:text-teal", t))
        print(f"{f}: rewritten (token classes now: {n})")
    else:
        print(f"{f}: no change")
