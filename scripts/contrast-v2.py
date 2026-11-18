#!/usr/bin/env python3
"""Compute WCAG 2.2 contrast ratios for DataVerse Academy v2 token pairs."""
import sys


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def rel_luminance(rgb):
    def chan(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (chan(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg: str, bg: str):
    l1 = rel_luminance(hex_to_rgb(fg))
    l2 = rel_luminance(hex_to_rgb(bg))
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


pairs = [
    # (label, fg, bg, theme)
    ("ink on canvas", "#1B1D24", "#FAF9F7", "light"),
    ("ink on surface", "#1B1D24", "#FFFFFF", "light"),
    ("ink-2 on surface", "#464954", "#FFFFFF", "light"),
    ("ink-3 on canvas", "#6D7080", "#FAF9F7", "light"),
    ("ink-3 on surface-subtle", "#6D7080", "#F4F3EE", "light"),
    ("primary indigo-600 text on canvas", "#4A4CC2", "#FAF9F7", "light"),
    ("link indigo-700 on canvas", "#3D3EA7", "#FAF9F7", "light"),
    ("ink-inverse on primary indigo-600", "#FBFAF8", "#4A4CC2", "light"),
    ("success-text on canvas", "#1B7A4E", "#FAF9F7", "light"),
    ("warning-text on canvas", "#96601A", "#FAF9F7", "light"),
    ("danger-text on canvas", "#B3362B", "#FAF9F7", "light"),
    ("info-text on canvas", "#2751A8", "#FAF9F7", "light"),
    ("gold-600 on canvas", "#9E6F1B", "#FAF9F7", "light"),
    ("school viz-1 Programming on canvas", "#4A4CC2", "#FAF9F7", "light"),
    ("school viz-2 Mathematics on canvas", "#784DC5", "#FAF9F7", "light"),
    ("school viz-9 Statistics on canvas", "#0F9D70", "#FAF9F7", "light"),
    ("school viz-10 Data Analysis on canvas", "#22736A", "#FAF9F7", "light"),
    ("school viz-5 Python Libraries on canvas", "#0E8FA8", "#FAF9F7", "light"),
    ("school viz-4 Machine Learning on canvas", "#C2415B", "#FAF9F7", "light"),
    ("school viz-7 Deep Learning on canvas", "#2D62C8", "#FAF9F7", "light"),
    ("school viz-6 Data Viz & BI on canvas", "#5E8C2E", "#FAF9F7", "light"),
    ("school viz-8 Career Development on canvas", "#9A7B54", "#FAF9F7", "light"),
    ("school viz-3 Classical AI on canvas", "#A16207", "#FAF9F7", "light"),
    ("--- dark ---", "", "", ""),
    ("ink on canvas", "#ECEDF4", "#0B0D14", "dark"),
    ("ink on surface", "#ECEDF4", "#10131D", "dark"),
    ("ink-2 on surface", "#ADB2C4", "#10131D", "dark"),
    ("ink-3 on canvas", "#7E8397", "#0B0D14", "dark"),
    ("ink-3 on surface-subtle", "#7E8397", "#161A27", "dark"),
    ("primary indigo-400 text on canvas", "#8189DF", "#0B0D14", "dark"),
    ("link #9CA3E8 on canvas", "#9CA3E8", "#0B0D14", "dark"),
    ("ink-inverse on primary indigo-400", "#0B0D14", "#8189DF", "dark"),
    ("success-text on canvas (dark)", "#57C88F", "#0B0D14", "dark"),
    ("warning-text on canvas (dark)", "#E0B25E", "#0B0D14", "dark"),
    ("danger-text on canvas (dark)", "#EF8073", "#0B0D14", "dark"),
    ("info-text on canvas (dark)", "#7FA8E6", "#0B0D14", "dark"),
    ("gold-300 on canvas (dark)", "#DDB970", "#0B0D14", "dark"),
    ("school viz-1 Programming on canvas (dark)", "#8189DF", "#0B0D14", "dark"),
    ("school viz-2 Mathematics on canvas (dark)", "#A98BDF", "#0B0D14", "dark"),
    ("school viz-9 Statistics on canvas (dark)", "#4FC492", "#0B0D14", "dark"),
    ("school viz-10 Data Analysis on canvas (dark)", "#6EC0B6", "#0B0D14", "dark"),
    ("school viz-5 Python Libraries on canvas (dark)", "#57BDCE", "#0B0D14", "dark"),
    ("school viz-4 Machine Learning on canvas (dark)", "#E08BA0", "#0B0D14", "dark"),
    ("school viz-7 Deep Learning on canvas (dark)", "#6FAEEA", "#0B0D14", "dark"),
    ("school viz-6 Data Viz & BI on canvas (dark)", "#A6C168", "#0B0D14", "dark"),
    ("school viz-8 Career Development on canvas (dark)", "#C4A578", "#0B0D14", "dark"),
    ("school viz-3 Classical AI on canvas (dark)", "#D9A85C", "#0B0D14", "dark"),
]

for label, fg, bg, theme in pairs:
    if not fg:
        print(label)
        continue
    r = ratio(fg, bg)
    ok = "AA-normal" if r >= 4.5 else ("AA-large" if r >= 3.0 else "FAIL")
    print(f"{label:44s} {theme:5s} {r:5.2f}:1  {ok}")
