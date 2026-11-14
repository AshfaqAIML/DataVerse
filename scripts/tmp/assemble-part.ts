/**
 * assemble-part.ts — build a part file from author fragments.
 *
 * Usage: bun scripts/tmp/assemble-part.ts <letter> <title> <tagline> <description>
 * Reads fragments from scripts/tmp/<letter>-author/:
 *   frag-lessons-1-3.ts  → export const LESSONS_A: Lesson[]
 *   frag-lessons-4-5.ts  → export const LESSONS_B: Lesson[]   (optional)
 *   frag-lessons-5-6.ts  → export const LESSONS_C: Lesson[]   (optional)
 *   frag-practice.ts     → EXERCISES, ASSESSMENT, PROJECT
 * Emits src/content/sql/chapters/part-<letter>.ts (text concatenation,
 * preserving the placeholder strings the accelerator replaces).
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";

const letter = process.argv[2]?.toLowerCase();
const title = process.argv[3];
const tagline = process.argv[4];
const description = process.argv[5];
if (!letter || !title || !tagline || !description) {
  console.error("usage: assemble-part.ts <letter> <title> <tagline> <description>");
  process.exit(1);
}
const dir = `scripts/tmp/${letter}-author`;
const outPath = `src/content/sql/chapters/part-${letter}.ts`;

function bodyOf(file: string, anchor: string, closer: string): string {
  const text = readFileSync(`${dir}/${file}`, "utf8");
  const start = text.indexOf(anchor);
  if (start === -1) throw new Error(`${file}: anchor not found: ${anchor}`);
  const bodyStart = start + anchor.length;
  const end = text.indexOf(closer, bodyStart);
  if (end === -1) throw new Error(`${file}: closer not found after anchor: ${closer}`);
  return text.slice(bodyStart, end).trimEnd();
}

const lessons: string[] = [];
const fragFiles = readdirSync(dir).filter((f) => /^frag-lessons/.test(f)).sort();
// explicit ordering: 1-3, 4-5, 5-6, j-... by natural sort of the numeric suffixes
fragFiles.sort((a, b) => {
  const num = (s: string) => (s.match(/(\d)-(\d)/) ?? s.match(/(\d+)/) ?? [0, 0]).slice(1).map(Number).join(".");
  return num(a).localeCompare(num(b), undefined, { numeric: true });
});
console.log("lesson fragments (order):", fragFiles.join(", "));
for (const f of fragFiles) {
  const text = readFileSync(`${dir}/${f}`, "utf8");
  const anchor = text.match(/export const (LESSONS_[A-Z]): Lesson\[\] = \[/);
  if (!anchor) throw new Error(`${f}: LESSONS export not found`);
  lessons.push(bodyOf(f, `export const ${anchor[1]}: Lesson[] = [`, "];").replace(/,\s*$/, ""));
}

const exercises = bodyOf("frag-practice.ts", "export const EXERCISES: SqlExercise[] = [", "];");
const assessment = bodyOf("frag-practice.ts", "export const ASSESSMENT: QuizQuestion[] = [", "];");
const project = bodyOf("frag-practice.ts", "export const PROJECT: MiniProject = {", "};");

const file = `/**
 * Part ${letter.toUpperCase()} — ${title}.
 *
 * ${description}
 * Every verified output comes from the compute/verify pipeline.
 */
import type { Part } from "@/lib/sqlcourse/types";

export const SQL_PART_${letter.toUpperCase()}: Part = {
  letter: "${letter.toUpperCase()}",
  title: "${title}",
  tagline: "${tagline}",
  description:
    "${description}",
  lessons: [
${lessons.join(",\n")}
  ],
  exercises: [
${exercises}
  ],
  assessment: [
${assessment}
  ],
  project: {
${project}
  },
};
`;

// sanity: no leftover export/import lines inside the bodies
for (const chunk of [...lessons, exercises, assessment, project]) {
  if (/export const|import type/.test(chunk)) throw new Error("leftover export/import inside fragment body");
}
// sanity: placeholder strings survive intact
const placeholders = (file.match(/result: \{ columns: \[\], rows: \[\] \}/g) ?? []).length
  + (file.match(/expected: \{ columns: \[\], rows: \[\] \}/g) ?? []).length
  + (file.match(/expectError: "COMPUTE"/g) ?? []).length;
console.log(`placeholders preserved: ${placeholders}`);

writeFileSync(outPath, file);
console.log(`wrote ${outPath} (${file.split("\n").length} lines)`);
if (!existsSync(outPath)) process.exit(1);
