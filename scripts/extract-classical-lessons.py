#!/usr/bin/env python3
"""Extract inline LESSON_*_NN consts from classical-ai part index files into
lesson-<x>-<nn>.ts files, replacing them with imports. Pure mechanical move."""
import re, sys, pathlib

ROOT = pathlib.Path("/home/z/my-project/src/content/classical-ai")

# part letter -> list of (const name, start line, end line) 1-based inclusive
PLAN = {
    "b": [("LESSON_B_02", 11, 268), ("LESSON_B_05", 270, 627)],
    "c": [("LESSON_C_01", 10, 212), ("LESSON_C_06", 214, 537)],
    "d": [("LESSON_D_02", 10, 207), ("LESSON_D_06", 209, 479), ("LESSON_D_08", 481, 676)],
    "e": [("LESSON_E_01", 10, 270), ("LESSON_E_05", 272, 461)],
    "f": [("LESSON_F_02", 11, 235), ("LESSON_F_06", 237, 453), ("LESSON_F_07", 455, 724)],
}

HEADER = (
    "/**\n"
    " * Lesson {slug} — extracted authoring unit (see agent-ctx/CLASSICAL-AUTHORING.md).\n"
    " */\n"
    'import type {{ ClassicalLesson }} from "@/lib/classicalai/types";\n\n'
    "export const {name}: ClassicalLesson = {{\n"
)

for letter, lessons in PLAN.items():
    idx = ROOT / f"part-{letter}" / "index.ts"
    lines = idx.read_text().splitlines(keepends=True)
    # collect slices bottom-up so line numbers stay valid
    out_lines = list(lines)
    imports = []
    for name, start, end in sorted(lessons, key=lambda t: -t[1]):
        slug = name.lower().replace("lesson_", "").replace("_", "-")
        body = "".join(out_lines[start - 1 : end])
        # body is "const NAME: ClassicalLesson = { ... };" — rewrite head/tail
        body = re.sub(r"^const LESSON_[A-Z]_\d+: ClassicalLesson = \{", "", body, count=1)
        body = re.sub(r"\};\s*$", "", body, count=1)
        lesson_file = ROOT / f"part-{letter}" / f"lesson-{slug}.ts"
        lesson_file.write_text(HEADER.format(slug=slug, name=name) + body + "\n};\n")
        imports.append(f'import {{ {name} }} from "./lesson-{slug}";')
        # remove the const block (and the blank line after it if present)
        del out_lines[start - 1 : end]
        if start - 2 < len(out_lines) and out_lines[start - 2].strip() == "":
            del out_lines[start - 2]
    # insert imports after the type imports
    text = "".join(out_lines)
    anchor = 'from "@/lib/course/types";\n'
    pos = text.index(anchor) + len(anchor)
    text = text[:pos] + "\n" + "\n".join(sorted(imports)) + "\n" + text[pos:]
    # drop now-unused ClassicalLesson type import
    text = text.replace(
        'import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";',
        'import type { ClassicalPart } from "@/lib/classicalai/types";',
    )
    idx.write_text(text)
    print(f"part-{letter}: extracted {len(lessons)} lessons")
print("done")
