/**
 * Dump the DataVerse Academy course catalog: registry subjects with full
 * structure + authored-course mapping. Output: scripts/catalog-dump.json
 *
 * Run: bun scripts/dump-catalog.ts
 */
import { curriculum } from "../src/lib/curriculum/data";
import type { SubjectDef } from "../src/lib/curriculum/types";
import { PYTHON_COURSE } from "../src/content/python";
import { SQL_COURSE } from "../src/content/sql";
import { NUMPY_COURSE } from "../src/content/numpy";
import { CLASSICAL_AI_COURSE } from "../src/content/classical-ai";
import { DATA_VIZ_COURSE } from "../src/content/dataviz";
import { MATH_COURSE } from "../src/content/math";
import * as fs from "node:fs";

// --- generic counters over the various course shapes ------------------
function countGeneric(course: any): { parts: number; lessons: number; minutes: number } {
  let lessons = 0;
  let minutes = 0;
  const parts = course.parts ?? [];
  for (const part of parts) {
    // python/numpy shape: part.modules[].chapters[].lessons[]
    if (Array.isArray(part.modules)) {
      for (const m of part.modules)
        for (const c of m.chapters ?? []) {
          const ls = (c.lessons ?? []).map((l: any) => l.lesson ?? l);
          lessons += ls.length;
          minutes += ls.reduce((n: number, l: any) => n + (l.minutes ?? 0), 0);
        }
    }
    // classical shape: part.chapters[].lessons[] or part.lessons[]
    if (Array.isArray(part.chapters)) {
      for (const c of part.chapters) {
        const ls = (c.lessons ?? []).map((l: any) => l.lesson ?? l);
        lessons += ls.length;
        minutes += ls.reduce((n: number, l: any) => n + (l.minutes ?? 0), 0);
      }
    }
    if (Array.isArray(part.lessons)) {
      const ls = part.lessons.map((l: any) => l.lesson ?? l);
      lessons += ls.length;
      minutes += ls.reduce((n: number, l: any) => n + (l.minutes ?? 0), 0);
    }
    // sql shape: part.chapters? handled; sql chapters may nest sections — lessons counted above if present
  }
  return { parts: parts.length, lessons, minutes };
}

// --- the authored-course bridge (mirrors src/lib/academy/student.ts) --
const classicalSlugs = CLASSICAL_AI_COURSE.parts.map((p: any) => p.subjectSlug);
const vizBridge: Record<string, string> = {
  "visualization-principles": "A",
  "statistical-charts": "B",
  "dashboard-design": "E",
  "data-storytelling": "E",
  "power-bi": "E",
  "tableau": "E",
};
const AUTHORED: Record<string, { course: string; note: string }> = {
  python: { course: "The Complete Python Programming Course (#/course)", note: "Parts A–J" },
  sql: { course: "The Complete SQL & PostgreSQL Course (#/sql)", note: "chapters + 6 case studies" },
  numpy: { course: "NumPy: The Complete Course (#/numpy)", note: "Parts A–J" },
  "git-github": { course: "Git & GitHub: The Complete Course (#/git)", note: "2 modules + final exam" },
  "jupyter-notebook": { course: "Jupyter Notebook: The Complete Course (#/jupyter)", note: "2 modules + final exam" },
  "programming-fundamentals": { course: "Programming Fundamentals: The Complete Course (#/progfund)", note: "4 modules + final exam" },
};
for (const s of classicalSlugs) AUTHORED[s] = { course: `Classical AI course part (#/classical)`, note: "one part per subject" };
for (const [s, letter] of Object.entries(vizBridge)) AUTHORED[s] = { course: `Data Visualization course part ${letter} (#/viz)`, note: "bridged to viz part" };
const mathBridge: Record<string, string> = {
  "arithmetic-foundations": "A",
  "fractions-percentages": "A",
  "algebra-fundamentals": "B",
  "equations-inequalities": "B",
  "functions-graphs": "B",
  "exponents-logarithms": "A",
  "trigonometry": "E",
  "vectors-matrices": "C",
  "linear-algebra": "C",
  "calculus": "D",
  "optimization": "D",
};
for (const [s, letter] of Object.entries(mathBridge)) AUTHORED[s] = { course: `Mathematics for Data Science course part ${letter} (#/math)`, note: "bridged to math part" };

// math course: partially assembled — parts on disk vs assembled
const mathAssembled = MATH_COURSE.parts.map((p: any) => p.title);
const mathOnDisk = fs.readdirSync("src/content/math").filter((f) => /^part-[a-z]\.ts$/.test(f));

// --- dump registry subjects ------------------------------------------
const subjects = curriculum.registry.subjects.map((s: SubjectDef) => ({
  slug: s.slug,
  code: s.code,
  school: s.school,
  schoolName: curriculum.registry.schools.find((x) => x.code === s.school)?.name ?? s.school,
  title: s.title,
  blurb: s.blurb,
  difficulty: s.difficulty,
  track: s.track,
  prerequisites: s.prerequisites,
  softPrerequisites: s.softPrerequisites,
  objectives: s.objectives,
  outcomes: s.outcomes,
  placementEligible: s.placementEligible,
  keywords: s.keywords,
  lessonCount: curriculum.lessonCount(s.slug),
  hours: curriculum.hours(s.slug),
  moduleCount: s.modules.length,
  modules: s.modules.map((m) => ({
    title: m.title,
    summary: m.summary,
    outcomes: m.outcomes,
    exerciseKinds: m.exerciseKinds,
    chapters: m.chapters.map((c) => ({
      title: c.title,
      focus: c.focus,
      lessons: c.lessons.map((l) => ({ title: l.title, minutes: l.minutes, type: l.type, summary: l.summary })),
    })),
    checkpoint: m.checkpoint,
  })),
  finalExam: s.finalExam,
  projects: s.projects,
  authored: !!AUTHORED[s.slug],
  authoredCourse: AUTHORED[s.slug]?.course ?? null,
}));

const out = {
  generatedAt: new Date().toISOString(),
  manifest: curriculum.registry.manifest,
  schools: curriculum.registry.schools,
  authoredCourses: {
    python: countGeneric(PYTHON_COURSE),
    sql: countGeneric(SQL_COURSE),
    numpy: countGeneric(NUMPY_COURSE),
    classical: countGeneric(CLASSICAL_AI_COURSE),
    dataviz: countGeneric(DATA_VIZ_COURSE),
    math: { ...countGeneric(MATH_COURSE), assembledParts: mathAssembled, partsOnDisk: mathOnDisk },
  },
  subjects,
};

fs.writeFileSync("scripts/catalog-dump.json", JSON.stringify(out, null, 2));
const authoredCount = subjects.filter((s) => s.authored).length;
console.log(`subjects total: ${subjects.length}`);
console.log(`authored (bridged): ${authoredCount}`);
console.log(`empty: ${subjects.length - authoredCount}`);
console.log(`manifest: ${JSON.stringify(out.manifest)}`);
console.log(`math assembled: ${JSON.stringify(mathAssembled)}; on disk: ${mathOnDisk.join(",")}`);
console.log(`course sizes: ${JSON.stringify(out.authoredCourses)}`);
