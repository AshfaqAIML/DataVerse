#!/usr/bin/env python3
"""Contrast audit: school identity colors — current legacy hexes vs proposed
v2 categorical tokens (viz-1..10) — on both theme canvases.

Text usages (Classical AI eyebrow) need >= 4.5:1; icon/border/dot usages are
graphical objects (WCAG 1.4.11) needing >= 3.0:1.
"""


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


CANVAS_L, SURFACE_L = "#FAF9F7", "#FFFFFF"
CANVAS_D, SURFACE_D = "#0B0D14", "#10131D"

CURRENT = {
    "A Programming": "#059669",
    "B Mathematics": "#4A4CC2",
    "C Statistics": "#DC3D5E",
    "D Data Analysis": "#0E8FA8",
    "E Python Libraries": "#2278C9",
    "F Machine Learning": "#DC5B13",
    "G Deep Learning & AI": "#8A62D0",
    "H Data Visualization & BI": "#D6408E",
    "I Career Development": "#64748B",
    "J Classical AI": "#A16207",
}

PROPOSED = {
    # school: (token, light, dark)
    "A Programming":        ("viz-1",  "#4A4CC2", "#8189DF"),
    "B Mathematics":        ("viz-2",  "#784DC5", "#A98BDF"),
    "C Statistics":         ("viz-9",  "#0F9D70", "#4FC492"),
    "D Data Analysis":      ("viz-10", "#22736A", "#6EC0B6"),
    "E Python Libraries":   ("viz-5",  "#0E8FA8", "#57BDCE"),
    "F Machine Learning":   ("viz-4",  "#C2415B", "#E08BA0"),
    "G Deep Learning & AI": ("viz-7",  "#2D62C8", "#6FAEEA"),
    "H Data Visualization & BI": ("viz-6", "#5E8C2E", "#A6C168"),
    "I Career Development": ("viz-8",  "#9A7B54", "#C4A578"),
    "J Classical AI":       ("viz-3",  "#A16207", "#D9A85C"),
}


def verdict(r, strict):
    floor = 4.5 if strict else 3.0
    return "PASS" if r >= floor else "FAIL"


print("=" * 78)
print("CURRENT legacy hexes — same static value in BOTH themes")
print("=" * 78)
for name, hexv in CURRENT.items():
    rl = ratio(hexv, CANVAS_L)
    rd = ratio(hexv, CANVAS_D)
    strict = name == "J Classical AI"  # only J renders its color as text today
    print(f"{name:28s} light {rl:5.2f}:1 {verdict(rl, strict):4s}   dark {rd:5.2f}:1 {verdict(rd, strict):4s}")

print()
print("=" * 78)
print("PROPOSED viz tokens — theme-aware (light value on Daylight, dark on Observatory)")
print("=" * 78)
for name, (tok, light, dark) in PROPOSED.items():
    rl = ratio(light, CANVAS_L)
    rd = ratio(dark, CANVAS_D)
    strict = name == "J Classical AI"
    print(f"{name:28s} {tok:6s} light {rl:5.2f}:1 {verdict(rl, strict):4s}   dark {rd:5.2f}:1 {verdict(rd, strict):4s}")

print()
print("=" * 78)
print("Cross-checks (proposed on the OTHER theme's canvas — var() must survive both"
      " in edge cases like light chips over dark panel-indigo)")
print("=" * 78)
for name, (tok, light, dark) in PROPOSED.items():
    rl_d = ratio(light, CANVAS_D)
    rd_l = ratio(dark, CANVAS_L)
    print(f"{name:28s} light-on-dark {rl_d:5.2f}:1   dark-on-light {rd_l:5.2f}:1")

print()
print("=" * 78)
print("Teal step candidates for viz-10 (Data Analysis)")
print("=" * 78)
for label, light, dark in [
    ("teal-500/teal-300", "#2A8C81", "#6EC0B6"),
    ("teal-600/teal-300", "#22736A", "#6EC0B6"),
    ("teal-600/teal-400", "#22736A", "#43A69A"),
    ("teal-700/teal-300", "#1B5D57", "#6EC0B6"),
]:
    print(f"{label:20s} light {ratio(light, CANVAS_L):5.2f}:1   dark {ratio(dark, CANVAS_D):5.2f}:1")
