/**
 * Per-school registry validation — the authoring gate for school files.
 *
 * Validates ONE school's subjects + placement bank in isolation:
 *   1. the subject rules from validate.ts (via a synthetic registry whose
 *      cross-school prerequisite references are stubbed),
 *   2. the cross-school CONTRACT below — exact slugs, codes, hard and soft
 *      prerequisites (the roadmap and graph depend on these being exact),
 *   3. the placement bank (coverage of every subject, question quality).
 *
 * Usage: bun scripts/verify-school.ts <letter>
 * Exits 1 on any error. Errors prefixed [REGISTRY] / [CONTRACT] / [PLACEMENT].
 */
import { SCHOOLS } from "../src/lib/curriculum/data/schools";
import { validateRegistry } from "../src/lib/curriculum/validate";
import type { PlacementBank, SubjectDef } from "../src/lib/curriculum/types";

// ---------------------------------------------------------------- load files

interface SchoolFiles {
  subjects: string;
  placement: string;
}

const FILES: Record<string, SchoolFiles> = {
  A: {
    subjects: "../src/lib/curriculum/data/schools/a-programming.ts",
    placement: "../src/lib/curriculum/data/placement/a-programming.ts",
  },
  B: {
    subjects: "../src/lib/curriculum/data/schools/b-mathematics.ts",
    placement: "../src/lib/curriculum/data/placement/b-mathematics.ts",
  },
  C: {
    subjects: "../src/lib/curriculum/data/schools/c-statistics.ts",
    placement: "../src/lib/curriculum/data/placement/c-statistics.ts",
  },
  D: {
    subjects: "../src/lib/curriculum/data/schools/d-data-analysis.ts",
    placement: "../src/lib/curriculum/data/placement/d-data-analysis.ts",
  },
  E: {
    subjects: "../src/lib/curriculum/data/schools/e-python-libraries.ts",
    placement: "../src/lib/curriculum/data/placement/e-python-libraries.ts",
  },
  F: {
    subjects: "../src/lib/curriculum/data/schools/f-machine-learning.ts",
    placement: "../src/lib/curriculum/data/placement/f-machine-learning.ts",
  },
  G: {
    subjects: "../src/lib/curriculum/data/schools/g-deep-learning-ai.ts",
    placement: "../src/lib/curriculum/data/placement/g-deep-learning-ai.ts",
  },
  H: {
    subjects: "../src/lib/curriculum/data/schools/h-visualization-bi.ts",
    placement: "../src/lib/curriculum/data/placement/h-visualization-bi.ts",
  },
  I: {
    subjects: "../src/lib/curriculum/data/schools/i-career-development.ts",
    placement: "../src/lib/curriculum/data/placement/i-career-development.ts",
  },
  J: {
    subjects: "../src/lib/curriculum/data/schools/j-classical-ai.ts",
    placement: "../src/lib/curriculum/data/placement/j-classical-ai.ts",
  },
};

/**
 * The cross-school contract: every NEW subject's exact code, difficulty,
 * track, hard and soft prerequisites. Pre-existing subjects (school A, C1,
 * E1) are intentionally absent — they are already authored.
 *
 * These edges are the academy's dependency backbone: the roadmaps and the
 * "math before ML" guarantee are validated against them at full-registry
 * time. A school file must match them EXACTLY.
 */
const CONTRACT: Record<string, Record<string, {
  code: string;
  difficulty: string;
  track: string;
  prerequisites: string[];
  softPrerequisites: string[];
}>> = {
  B: {
    "arithmetic-foundations": { code: "B1", difficulty: "beginner", track: "foundation", prerequisites: [], softPrerequisites: [] },
    "fractions-percentages": { code: "B2", difficulty: "beginner", track: "foundation", prerequisites: ["arithmetic-foundations"], softPrerequisites: [] },
    "algebra-fundamentals": { code: "B3", difficulty: "beginner", track: "foundation", prerequisites: ["fractions-percentages"], softPrerequisites: [] },
    "equations-inequalities": { code: "B4", difficulty: "beginner", track: "foundation", prerequisites: ["algebra-fundamentals"], softPrerequisites: [] },
    "functions-graphs": { code: "B5", difficulty: "beginner", track: "foundation", prerequisites: ["algebra-fundamentals"], softPrerequisites: [] },
    "exponents-logarithms": { code: "B6", difficulty: "beginner", track: "foundation", prerequisites: ["algebra-fundamentals"], softPrerequisites: [] },
    trigonometry: { code: "B7", difficulty: "intermediate", track: "core", prerequisites: ["functions-graphs"], softPrerequisites: [] },
    "vectors-matrices": { code: "B8", difficulty: "beginner", track: "foundation", prerequisites: ["algebra-fundamentals"], softPrerequisites: [] },
    "linear-algebra": { code: "B9", difficulty: "intermediate", track: "core", prerequisites: ["vectors-matrices"], softPrerequisites: [] },
    calculus: { code: "B10", difficulty: "intermediate", track: "core", prerequisites: ["functions-graphs", "exponents-logarithms"], softPrerequisites: [] },
    optimization: { code: "B11", difficulty: "advanced", track: "specialization", prerequisites: ["linear-algebra", "calculus"], softPrerequisites: [] },
  },
  C: {
    "statistics-thinking": { code: "C2", difficulty: "beginner", track: "foundation", prerequisites: [], softPrerequisites: [] },
    probability: { code: "C3", difficulty: "beginner", track: "foundation", prerequisites: ["fractions-percentages"], softPrerequisites: ["statistics-thinking", "descriptive-statistics"] },
    "probability-distributions": { code: "C4", difficulty: "beginner", track: "foundation", prerequisites: ["probability"], softPrerequisites: ["functions-graphs"] },
    sampling: { code: "C5", difficulty: "intermediate", track: "core", prerequisites: ["descriptive-statistics", "probability"], softPrerequisites: [] },
    "confidence-intervals": { code: "C6", difficulty: "intermediate", track: "core", prerequisites: ["sampling"], softPrerequisites: [] },
    "hypothesis-testing": { code: "C7", difficulty: "intermediate", track: "core", prerequisites: ["confidence-intervals"], softPrerequisites: [] },
    correlation: { code: "C8", difficulty: "beginner", track: "core", prerequisites: ["descriptive-statistics", "functions-graphs"], softPrerequisites: [] },
    regression: { code: "C9", difficulty: "intermediate", track: "core", prerequisites: ["correlation"], softPrerequisites: [] },
    "bayesian-statistics": { code: "C10", difficulty: "advanced", track: "specialization", prerequisites: ["probability", "probability-distributions"], softPrerequisites: [] },
    "statistical-inference": { code: "C11", difficulty: "advanced", track: "core", prerequisites: ["confidence-intervals", "hypothesis-testing"], softPrerequisites: [] },
  },
  D: {
    "data-analytics-fundamentals": { code: "D1", difficulty: "beginner", track: "foundation", prerequisites: ["python"], softPrerequisites: [] },
    "data-collection": { code: "D2", difficulty: "beginner", track: "foundation", prerequisites: ["data-analytics-fundamentals"], softPrerequisites: [] },
    "data-cleaning": { code: "D3", difficulty: "intermediate", track: "core", prerequisites: ["data-collection", "pandas"], softPrerequisites: [] },
    "data-transformation": { code: "D4", difficulty: "intermediate", track: "core", prerequisites: ["data-cleaning"], softPrerequisites: [] },
    "exploratory-data-analysis": { code: "D5", difficulty: "intermediate", track: "core", prerequisites: ["data-transformation", "descriptive-statistics"], softPrerequisites: [] },
    "business-analytics": { code: "D6", difficulty: "intermediate", track: "specialization", prerequisites: ["exploratory-data-analysis"], softPrerequisites: ["excel"] },
    excel: { code: "D7", difficulty: "beginner", track: "foundation", prerequisites: [], softPrerequisites: [] },
    "analytical-thinking": { code: "D8", difficulty: "beginner", track: "foundation", prerequisites: [], softPrerequisites: [] },
    "case-studies": { code: "D9", difficulty: "intermediate", track: "specialization", prerequisites: ["business-analytics", "exploratory-data-analysis"], softPrerequisites: ["dashboard-design"] },
  },
  E: {
    pandas: { code: "E2", difficulty: "intermediate", track: "foundation", prerequisites: ["numpy"], softPrerequisites: [] },
    polars: { code: "E3", difficulty: "advanced", track: "specialization", prerequisites: ["pandas"], softPrerequisites: [] },
    scipy: { code: "E4", difficulty: "intermediate", track: "core", prerequisites: ["numpy"], softPrerequisites: ["descriptive-statistics", "probability-distributions"] },
    statsmodels: { code: "E5", difficulty: "advanced", track: "specialization", prerequisites: ["pandas", "hypothesis-testing"], softPrerequisites: ["regression"] },
    matplotlib: { code: "E6", difficulty: "beginner", track: "foundation", prerequisites: ["numpy"], softPrerequisites: ["visualization-principles"] },
    seaborn: { code: "E7", difficulty: "beginner", track: "core", prerequisites: ["matplotlib"], softPrerequisites: ["statistical-charts"] },
    plotly: { code: "E8", difficulty: "intermediate", track: "specialization", prerequisites: ["matplotlib"], softPrerequisites: [] },
    "scikit-learn": { code: "E9", difficulty: "intermediate", track: "core", prerequisites: ["pandas"], softPrerequisites: ["ml-fundamentals", "descriptive-statistics", "linear-algebra"] },
  },
  F: {
    "ml-fundamentals": { code: "F1", difficulty: "intermediate", track: "core", prerequisites: ["pandas", "descriptive-statistics", "linear-algebra"], softPrerequisites: ["probability", "optimization"] },
    "supervised-learning": { code: "F2", difficulty: "intermediate", track: "core", prerequisites: ["ml-fundamentals"], softPrerequisites: [] },
    "unsupervised-learning": { code: "F3", difficulty: "intermediate", track: "core", prerequisites: ["ml-fundamentals"], softPrerequisites: [] },
    "ml-regression": { code: "F4", difficulty: "intermediate", track: "core", prerequisites: ["supervised-learning", "regression"], softPrerequisites: [] },
    classification: { code: "F5", difficulty: "intermediate", track: "core", prerequisites: ["supervised-learning"], softPrerequisites: [] },
    clustering: { code: "F6", difficulty: "intermediate", track: "core", prerequisites: ["unsupervised-learning", "linear-algebra"], softPrerequisites: [] },
    "ensemble-learning": { code: "F7", difficulty: "advanced", track: "core", prerequisites: ["ml-regression", "classification"], softPrerequisites: [] },
    "feature-engineering": { code: "F8", difficulty: "intermediate", track: "core", prerequisites: ["supervised-learning"], softPrerequisites: [] },
    "model-evaluation": { code: "F9", difficulty: "intermediate", track: "core", prerequisites: ["supervised-learning", "hypothesis-testing"], softPrerequisites: [] },
    "model-selection": { code: "F10", difficulty: "advanced", track: "core", prerequisites: ["model-evaluation"], softPrerequisites: [] },
    "hyperparameter-tuning": { code: "F11", difficulty: "advanced", track: "specialization", prerequisites: ["model-evaluation", "optimization"], softPrerequisites: [] },
    "model-interpretation": { code: "F12", difficulty: "advanced", track: "specialization", prerequisites: ["model-evaluation"], softPrerequisites: [] },
  },
  G: {
    "neural-networks": { code: "G1", difficulty: "advanced", track: "core", prerequisites: ["ml-fundamentals", "linear-algebra"], softPrerequisites: ["calculus"] },
    backpropagation: { code: "G2", difficulty: "advanced", track: "core", prerequisites: ["neural-networks", "calculus"], softPrerequisites: [] },
    "deep-learning-optimization": { code: "G3", difficulty: "advanced", track: "specialization", prerequisites: ["backpropagation", "optimization"], softPrerequisites: [] },
    pytorch: { code: "G4", difficulty: "advanced", track: "core", prerequisites: ["backpropagation"], softPrerequisites: [] },
    "computer-vision": { code: "G5", difficulty: "advanced", track: "specialization", prerequisites: ["pytorch"], softPrerequisites: [] },
    nlp: { code: "G6", difficulty: "advanced", track: "specialization", prerequisites: ["pytorch"], softPrerequisites: [] },
    transformers: { code: "G7", difficulty: "advanced", track: "specialization", prerequisites: ["nlp"], softPrerequisites: ["probability-distributions"] },
    "model-deployment": { code: "G8", difficulty: "advanced", track: "specialization", prerequisites: ["pytorch", "git-github"], softPrerequisites: [] },
  },
  H: {
    "visualization-principles": { code: "H1", difficulty: "beginner", track: "foundation", prerequisites: [], softPrerequisites: [] },
    "statistical-charts": { code: "H2", difficulty: "intermediate", track: "core", prerequisites: ["visualization-principles", "descriptive-statistics"], softPrerequisites: [] },
    "dashboard-design": { code: "H3", difficulty: "intermediate", track: "core", prerequisites: ["visualization-principles"], softPrerequisites: [] },
    "data-storytelling": { code: "H4", difficulty: "beginner", track: "core", prerequisites: ["visualization-principles"], softPrerequisites: [] },
    "power-bi": { code: "H5", difficulty: "intermediate", track: "specialization", prerequisites: ["dashboard-design"], softPrerequisites: [] },
    tableau: { code: "H6", difficulty: "intermediate", track: "specialization", prerequisites: ["dashboard-design"], softPrerequisites: [] },
  },
  I: {
    "portfolio-projects": { code: "I1", difficulty: "intermediate", track: "career", prerequisites: ["pandas", "matplotlib"], softPrerequisites: [] },
    "github-portfolio": { code: "I2", difficulty: "beginner", track: "career", prerequisites: ["git-github"], softPrerequisites: [] },
    "interview-preparation": { code: "I3", difficulty: "intermediate", track: "career", prerequisites: ["portfolio-projects"], softPrerequisites: ["model-evaluation"] },
    "resume-preparation": { code: "I4", difficulty: "beginner", track: "career", prerequisites: ["portfolio-projects"], softPrerequisites: [] },
    "practical-assessments": { code: "I5", difficulty: "intermediate", track: "career", prerequisites: ["portfolio-projects"], softPrerequisites: [] },
    "capstone-projects": { code: "I6", difficulty: "advanced", track: "career", prerequisites: ["portfolio-projects", "exploratory-data-analysis", "model-evaluation"], softPrerequisites: [] },
  },
  J: {
    "search-problem-solving": { code: "J1", difficulty: "intermediate", track: "core", prerequisites: ["python"], softPrerequisites: [] },
    "adversarial-search-games": { code: "J2", difficulty: "intermediate", track: "core", prerequisites: ["search-problem-solving"], softPrerequisites: [] },
    "constraint-satisfaction": { code: "J3", difficulty: "intermediate", track: "core", prerequisites: ["search-problem-solving"], softPrerequisites: [] },
    "knowledge-representation": { code: "J4", difficulty: "intermediate", track: "core", prerequisites: ["python"], softPrerequisites: ["search-problem-solving"] },
    "classical-planning": { code: "J5", difficulty: "advanced", track: "specialization", prerequisites: ["search-problem-solving", "knowledge-representation"], softPrerequisites: [] },
    "expert-systems-uncertainty": { code: "J6", difficulty: "advanced", track: "specialization", prerequisites: ["knowledge-representation"], softPrerequisites: [] },
  },
};

// ------------------------------------------------------------ runtime checks

const LESSON_TYPES = new Set(["concept", "code", "worked-example", "guided-practice", "reading", "review"]);
const EXERCISE_KINDS = new Set([
  "concept-check", "multiple-choice", "fill-in", "parsons", "predict-output", "write-code",
  "debug", "calculation", "derive", "interpret-results", "dataset-task", "case-analysis",
  "mock-interview", "design-review",
]);
const TIERS = new Set(["guided", "independent", "capstone"]);
const DIFFICULTIES = new Set(["beginner", "intermediate", "advanced"]);
const TRACKS = new Set(["foundation", "core", "specialization", "career"]);

const errors: string[] = [];
const warnings: string[] = [];
const E = (tag: string, msg: string) => errors.push(`[${tag}] ${msg}`);
const W = (tag: string, msg: string) => warnings.push(`[${tag}] ${msg}`);

/** Minimal subject that satisfies every per-subject rule — fills prereq holes. */
function stubSubject(slug: string): SubjectDef {
  const lesson = (t: string) => ({ title: t, minutes: 20, type: "concept" as const, summary: `Stub lesson ${t} for ${slug}.`, concepts: ["stub", "reference"], exercises: 2 });
  return {
    slug,
    school: "A",
    code: `ZZ-${slug.slice(0, 6)}`,
    title: `Stub ${slug}`,
    blurb: `Cross-school stub standing in for ${slug} during isolated validation.`,
    difficulty: "beginner",
    track: "foundation",
    prerequisites: [],
    softPrerequisites: [],
    objectives: ["Objective one", "Objective two", "Objective three"],
    outcomes: ["Outcome one", "Outcome two", "Outcome three"],
    modules: [
      {
        title: "Stub module",
        summary: "Stub module summary",
        outcomes: ["O1", "O2"],
        exerciseKinds: ["concept-check", "calculation"],
        chapters: [
          { title: "Stub chapter", focus: "Stub chapter focus", lessons: [lesson("a"), lesson("b")] },
          { title: "Stub chapter 2", focus: "Stub chapter focus 2", lessons: [lesson("c"), lesson("d")] },
        ],
        checkpoint: { minutes: 20, questions: 12, passingScore: 80 },
      },
      {
        title: "Stub module 2",
        summary: "Stub module summary 2",
        outcomes: ["O1", "O2"],
        exerciseKinds: ["concept-check", "calculation"],
        chapters: [
          { title: "Stub chapter", focus: "Stub chapter focus", lessons: [lesson("e"), lesson("f")] },
          { title: "Stub chapter 2", focus: "Stub chapter focus 2", lessons: [lesson("g"), lesson("h")] },
        ],
        checkpoint: { minutes: 20, questions: 12, passingScore: 80 },
      },
    ],
    finalExam: { title: "Stub exam", minutes: 45, questions: 12, passingScore: 80 },
    projects: [
      {
        title: "Stub project",
        brief: `Stub project brief for ${slug}.`,
        hours: 4,
        tier: "guided",
        deliverables: ["D1", "D2"],
        rubric: ["R1", "R2"],
        tools: ["None"],
      },
    ],
    placementEligible: false,
    keywords: ["stub"],
  };
}

function checkEnum(subjects: SubjectDef[]) {
  for (const s of subjects) {
    if (!DIFFICULTIES.has(s.difficulty)) E("REGISTRY", `${s.slug}: invalid difficulty '${s.difficulty}'`);
    if (!TRACKS.has(s.track)) E("REGISTRY", `${s.slug}: invalid track '${s.track}'`);
    for (const m of s.modules) {
      for (const k of m.exerciseKinds) if (!EXERCISE_KINDS.has(k)) E("REGISTRY", `${s.slug}/${m.title}: invalid exerciseKind '${k}'`);
      for (const c of m.chapters)
        for (const l of c.lessons) if (!LESSON_TYPES.has(l.type)) E("REGISTRY", `${s.slug}/${l.title}: invalid lesson type '${l.type}'`);
    }
    for (const p of s.projects) if (!TIERS.has(p.tier)) E("REGISTRY", `${s.slug}/${p.title}: invalid project tier '${p.tier}'`);
  }
}

function checkBanks(banks: PlacementBank, subjects: SubjectDef[], required: boolean) {
  for (const s of subjects) {
    const bank = banks[s.slug];
    if (!bank || bank.length === 0) {
      if (required) E("PLACEMENT", `${s.slug}: no placement bank authored (10 questions required)`);
      else W("PLACEMENT", `${s.slug}: placement bank missing (warn only because the bank file itself is absent)`);
      continue;
    }
    if (!s.placementEligible) E("PLACEMENT", `${s.slug}: has a bank but placementEligible is false`);
    if (bank.length < 8) E("PLACEMENT", `${s.slug}: bank has ${bank.length} questions — at least 8 (10 recommended)`);
    const seen = new Set<string>();
    bank.forEach((q, i) => {
      const p = `${s.slug} q${i + 1}`;
      if (seen.has(q.id)) E("PLACEMENT", `${p}: duplicate id '${q.id}'`);
      seen.add(q.id);
      if (!q.id.startsWith(`${s.slug}-p`)) W("PLACEMENT", `${p}: id '${q.id}' does not follow '${s.slug}-pN'`);
      if (q.prompt.trim().length < 15) E("PLACEMENT", `${p}: prompt too short`);
      if (q.options.length < 3 || q.options.length > 5) E("PLACEMENT", `${p}: ${q.options.length} options (need 3-5)`);
      if (q.answer < 0 || q.answer >= q.options.length) E("PLACEMENT", `${p}: answer index ${q.answer} out of range`);
      if (q.explanation.trim().length < 20) E("PLACEMENT", `${p}: explanation too short`);
    });
  }
}

// ------------------------------------------------------------------------ main

const letter = process.argv[2]?.toUpperCase();
if (!letter || !FILES[letter]) {
  console.error("Usage: bun scripts/verify-school.ts <A|B|C|D|E|F|G|H|I>");
  process.exit(1);
}

const mod = await import(FILES[letter].subjects);
const subjects: SubjectDef[] = mod[Object.keys(mod).find((k) => k.startsWith("school"))!] as SubjectDef[];
if (!Array.isArray(subjects) || subjects.length === 0) {
  console.error(`No 'school<letter>' array export found in ${FILES[letter].subjects}`);
  process.exit(1);
}

// ---- contract check (exact slugs/codes/edges for NEW subjects)
const contract = CONTRACT[letter] ?? {};
const expectedSlugs = Object.keys(contract);
const actualSlugs = subjects.map((s) => s.slug);
for (const s of subjects) {
  const c = contract[s.slug];
  if (!c) continue; // pre-existing subject (school A, C1, E1)
  if (s.code !== c.code) E("CONTRACT", `${s.slug}: code '${s.code}' but contract says '${c.code}'`);
  if (s.difficulty !== c.difficulty) E("CONTRACT", `${s.slug}: difficulty '${s.difficulty}' but contract says '${c.difficulty}'`);
  if (s.track !== c.track) E("CONTRACT", `${s.slug}: track '${s.track}' but contract says '${c.track}'`);
  const hard = [...s.prerequisites].sort().join(",");
  const wantHard = [...c.prerequisites].sort().join(",");
  if (hard !== wantHard) E("CONTRACT", `${s.slug}: prerequisites [${s.prerequisites.join(", ")}] but contract requires [${c.prerequisites.join(", ")}]`);
  const soft = [...s.softPrerequisites].sort().join(",");
  const wantSoft = [...c.softPrerequisites].sort().join(",");
  if (soft !== wantSoft) E("CONTRACT", `${s.slug}: softPrerequisites [${s.softPrerequisites.join(", ")}] but contract requires [${c.softPrerequisites.join(", ")}]`);
  if (!s.placementEligible) E("CONTRACT", `${s.slug}: placementEligible must be true`);
}
for (const slug of expectedSlugs) {
  if (!actualSlugs.includes(slug)) E("CONTRACT", `missing subject '${slug}' (${contract[slug].code})`);
}
const unexpected = actualSlugs.filter((s) => !contract[s]);
if (unexpected.length > 0 && letter !== "A" && letter !== "C" && letter !== "E") {
  E("CONTRACT", `unexpected subjects not in contract: ${unexpected.join(", ")}`);
}

// ---- registry rules (with stubs for cross-school references)
const local = new Set(actualSlugs);
const stubs: SubjectDef[] = [];
const stubSlugs = new Set<string>();
for (const s of subjects) {
  for (const p of [...s.prerequisites, ...s.softPrerequisites]) {
    if (!local.has(p) && !stubSlugs.has(p)) {
      stubs.push(stubSubject(p));
      stubSlugs.add(p);
    }
  }
}

const report = validateRegistry({
  version: 1,
  contentVersion: "dev",
  schools: SCHOOLS,
  subjects: [...subjects, ...stubs],
  roadmaps: [],
  manifest: {
    subjects: subjects.length, modules: 0, chapters: 0, lessons: 0, exercises: 0,
    assessments: 0, projects: 0, totalHours: 0, placementEligible: 0,
    bySchool: {} as never,
  },
});

for (const issue of report.errors) {
  const root = issue.path.split(".")[0];
  if (stubSlugs.has(root)) continue; // stubs are expected to be minimal
  E("REGISTRY", `${issue.path}: ${issue.message}`);
}
for (const issue of report.warnings) {
  const root = issue.path.split(".")[0];
  if (stubSlugs.has(root)) continue;
  W("REGISTRY", `${issue.path}: ${issue.message}`);
}

checkEnum(subjects);

// ---- placement banks
let banks: PlacementBank | null = null;
try {
  banks = (await import(FILES[letter].placement))[Object.keys(await import(FILES[letter].placement)).find((k) => k.endsWith("Placement"))!] as PlacementBank;
} catch {
  W("PLACEMENT", `placement file not found yet: ${FILES[letter].placement}`);
}
if (banks) checkBanks(banks, subjects, true);

// School I's agent also authors the School A banks.
if (letter === "I") {
  try {
    const modA = await import("../src/lib/curriculum/data/placement/a-programming.ts");
    const banksA = Object.values(modA).find((v): v is PlacementBank => typeof v === "object" && v !== null && !Array.isArray(v)) ?? null;
    const modASubjects = await import("../src/lib/curriculum/data/schools/a-programming.ts");
    const subjectsA = (modASubjects as { schoolA: SubjectDef[] }).schoolA;
    if (banksA && subjectsA) {
      console.log("Also validating School A placement banks...");
      checkBanks(banksA, subjectsA, true);
    }
  } catch {
    W("PLACEMENT", "School A placement banks not authored yet (expected from the School I agent)");
  }
}

// ---- summary
const lessons = subjects.reduce(
  (n, s) => n + s.modules.reduce((m, m2) => m + m2.chapters.reduce((k, c) => k + c.lessons.length, 0), 0), 0
);
const bankCount = banks ? Object.values(banks).reduce((n, q) => n + q.length, 0) : 0;

console.log(`\n=== School ${letter} validation ===`);
console.log(`Subjects          : ${subjects.length} (${lessons} lessons)`);
console.log(`Placement banks   : ${banks ? Object.keys(banks).length : 0} subjects, ${bankCount} questions`);
console.log(`Errors            : ${errors.length}`);
console.log(`Warnings          : ${warnings.length}`);
if (errors.length > 0) {
  console.log("\n--- ERRORS ---");
  for (const e of errors) console.log(`* ${e}`);
  process.exit(1);
}
if (warnings.length > 0) {
  console.log("\n--- WARNINGS ---");
  for (const w of warnings) console.log(`* ${w}`);
}
console.log(`\nSCHOOL ${letter}: CLEAN`);
