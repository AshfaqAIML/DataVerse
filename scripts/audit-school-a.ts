/**
 * School A completion audit — verifies all five School A subjects are fully
 * served by authored interactive courses, and scans for stub/placeholder
 * content. Run: bun scripts/audit-school-a.ts
 */
import { PYTHON_COURSE } from "@/content/python";
import { PYTHON_FINAL_EXAM } from "@/content/python/exam";
import { SQL_COURSE } from "@/content/sql";
import { SQL_FINAL_EXAM } from "@/content/sql/exam";
import { GIT_COURSE } from "@/content/git";
import { JUPYTER_COURSE } from "@/content/jupyter";
import { PROGFUND_COURSE } from "@/content/progfund";
import type { FinalExam } from "@/lib/finalcourse/types";
import type { Course } from "@/lib/course/types";

type Any = any;

const COURSES: Array<{ subject: string; course: Any; exam?: FinalExam }> = [
  { subject: "A1 Python", course: PYTHON_COURSE, exam: PYTHON_FINAL_EXAM },
  { subject: "A2 SQL", course: SQL_COURSE, exam: SQL_FINAL_EXAM },
  { subject: "A3 Git & GitHub", course: GIT_COURSE },
  { subject: "A4 Jupyter Notebook", course: JUPYTER_COURSE },
  { subject: "A5 Programming Fundamentals", course: PROGFUND_COURSE },
];

const STUB_MARKERS = [
  "TODO", "FIXME", "coming soon", "PLACEHOLDER", "Lorem ipsum",
  "to be authored", "not yet authored", "TBD", "STUB —",
];

let problems = 0;

console.log("SUBJECT            PARTS LESSONS  HOURS  EXER  ASM-Q  EXAM-Q  PROJ  ISSUES");
console.log("---------------------------------------------------------------------------------");
let tL = 0, tM = 0, tE = 0, tA = 0, tQ = 0;

for (const { subject, course, exam: standaloneExam } of COURSES) {
  const parts: Any[] = course.parts ?? [];
  let lessons = 0, minutes = 0, exercises = 0, assessmentQ = 0, projects = 0;
  const issues: string[] = [];
  const seenSlugs = new Set<string>();

  for (const p of parts) {
    for (const l of p.lessons ?? []) {
      lessons++;
      minutes += l.minutes ?? 0;
      if (!l.slug) issues.push(`part ${p.letter}: lesson without slug`);
      else if (seenSlugs.has(l.slug)) issues.push(`duplicate lesson slug ${l.slug}`);
      seenSlugs.add(l.slug);
      for (const field of ["title", "summary", "why", "kind"] as const) {
        if (!l[field]) issues.push(`${l.slug}: missing ${field}`);
      }
      if (!l.blocks?.length) issues.push(`${l.slug}: no blocks`);
      if (!l.objectives?.length) issues.push(`${l.slug}: no objectives`);
      if (!l.terms?.length) issues.push(`${l.slug}: no terms`);
      if (!l.mistakes?.length) issues.push(`${l.slug}: no mistakes`);
      if (!l.takeaways?.length) issues.push(`${l.slug}: no takeaways`);
      if (!l.quiz?.length) issues.push(`${l.slug}: no knowledge check`);
      for (const b of l.blocks ?? []) {
        if (b.kind === "code" && b.lang !== "text" && b.lang !== "bash"
            && !b.output && !b.expectError && !b.outputNote) {
          issues.push(`${l.slug}: code block without output/expectError`);
        }
      }
      // Stub scan on PROSE fields only. TODO markers inside code blocks and
      // exercise/project STARTER code are platform convention (the MiniProject
      // type documents "Starter code with TODO markers"), so scanning raw
      // JSON would false-positive on intentional teaching material.
      const prose = JSON.stringify({
        title: l.title, summary: l.summary, why: l.why,
        objectives: l.objectives, takeaways: l.takeaways,
        terms: l.terms, mistakes: l.mistakes, quiz: l.quiz,
        headings: (l.blocks ?? []).filter((b: Any) => b.kind === "heading").map((b: Any) => b.text),
      });
      for (const m of STUB_MARKERS) if (prose.includes(m)) issues.push(`${l.slug}: "${m}"`);
    }
    exercises += p.exercises?.length ?? 0;
    assessmentQ += p.assessment?.length ?? 0;
    if (p.project?.title && p.project.title.trim()) projects++;
    if (!p.assessment?.length) issues.push(`part ${p.letter}: no checkpoint assessment`);
    if (!p.project?.title) issues.push(`part ${p.letter}: no project`);
    const pjson = JSON.stringify({
      e: (p.exercises ?? []).map((e: Any) => ({ id: e.id, title: e.title, prompt: e.prompt, concepts: e.concepts })),
      a: p.assessment ?? [],
      p: p.project ? { title: p.project.title, brief: p.project.brief, requirements: p.project.requirements, steps: p.project.steps } : null,
    });
    for (const m of STUB_MARKERS) if (pjson.includes(m)) issues.push(`part ${p.letter}: "${m}"`);
  }

  const exam = course.finalExam ?? standaloneExam;
  const examQ = exam?.questions?.length ?? 0;
  if (!exam || !exam.questions?.length || !exam.passMark) issues.push("registry final exam missing");
  const examJson = JSON.stringify(exam ?? {});
  for (const m of STUB_MARKERS) if (examJson.includes(m)) issues.push(`exam: "${m}"`);

  // exercise quality: solutions present. SQL part A exercises are concept
  // mode (multiple choice, auto-graded on selection) and carry no solution
  // by design; every other exercise must have a solution or expected output.
  for (const p of parts) {
    for (const e of p.exercises ?? []) {
      if (e.mode === "concept") continue;
      if (!e.solution && !e.expectedOutput) issues.push(`exercise ${e.id}: no solution/expectedOutput`);
      if (!e.concepts?.length) issues.push(`exercise ${e.id}: no concepts`);
    }
  }

  problems += issues.length;
  tL += lessons; tM += minutes; tE += exercises; tA += assessmentQ; tQ += examQ;
  console.log(
    subject.padEnd(18),
    String(parts.length).padStart(5),
    String(lessons).padStart(7),
    (Math.round((minutes / 60) * 10) / 10 + " h").padStart(7),
    String(exercises).padStart(5),
    String(assessmentQ).padStart(6),
    String(examQ).padStart(7),
    String(projects).padStart(5),
    String(issues.length).padStart(6),
  );
  if (issues.length) issues.slice(0, 15).forEach((i) => console.log("     !", i));
}

console.log("---------------------------------------------------------------------------------");
console.log(
  "TOTAL".padEnd(18), String(COURSES.length).padStart(5), String(tL).padStart(7),
  (Math.round((tM / 60) * 10) / 10 + " h").padStart(7), String(tE).padStart(5),
  String(tA).padStart(6), String(tQ).padStart(7), "".padStart(5), String(problems).padStart(6),
);
console.log(problems === 0
  ? "\nSCHOOL A: COMPLETE — 5/5 subjects served, no stubs, no placeholders."
  : `\nSCHOOL A: INCOMPLETE — ${problems} issue(s).`);
