/** Dump Part P exercisable content to JSON for the Pyodide harness. */
import { writeFileSync } from "node:fs";
import { PART_P } from "../../src/content/matplotlib/part-p";

const items: { id: string; kind: string; code: string; expected: string }[] = [];

for (const ex of PART_P.exercises) {
  items.push({ id: ex.id, kind: "exercise-solution", code: ex.solution ?? "", expected: ex.expectedOutput ?? "" });
}

for (const lesson of PART_P.lessons) {
  for (const block of lesson.blocks) {
    if (block.kind === "plotDoc") {
      items.push({ id: `${lesson.slug}:plotDoc:${block.name}`, kind: "plotDoc", code: block.example, expected: block.exampleOutput });
    }
    if (block.kind === "plotDemo") {
      items.push({ id: `${lesson.slug}:plotDemo:${block.title}`, kind: "plotDemo", code: block.code, expected: block.output ?? "" });
    }
  }
}

items.push({ id: "project-solution", kind: "project", code: PART_P.project.solution ?? "", expected: "" });

writeFileSync("/home/z/my-project/scripts/tmp/part-p-content.json", JSON.stringify(items, null, 1));
console.log(`dumped ${items.length} items (${items.filter((i) => i.expected).length} with expected outputs)`);
