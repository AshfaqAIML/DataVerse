/**
 * Generates stub part files for Parts B–J (pre-wiring imports so parallel
 * authoring agents never touch shared files), and prints the index.ts
 * import block to paste. Run once; agents then replace stubs with content.
 */
import { writeFileSync, readFileSync } from "node:fs";

const PARTS: Array<{ letter: string; const: string; title: string; tagline: string; description: string }> = [
  { letter: "B", const: "PART_B", title: "Programming Fundamentals", tagline: "The vocabulary of every program: data, names, and operations", description: "Variables, data types, numbers, strings, booleans, conversions, input/output, operators, expressions, and comments — the complete foundation of writing Python." },
  { letter: "C", const: "PART_C", title: "Decision Making", tagline: "Teaching your program to choose", description: "if, if-else, elif, nested conditions, and the logical operators that power every real application's decision logic." },
  { letter: "D", const: "PART_D", title: "Loops", tagline: "Doing it a thousand times without writing it a thousand times", description: "for loops, while loops, range(), break, continue, nested loops, and classic pattern problems that build real loop fluency." },
  { letter: "E", const: "PART_E", title: "Data Structures", tagline: "Lists, tuples, sets, and dictionaries — Python's containers", description: "The four core collections, plus indexing, slicing, iteration, and nested structures — the toolkit of all data work." },
  { letter: "F", const: "PART_F", title: "Functions", tagline: "Packaging logic into reusable building blocks", description: "Defining functions, parameters, arguments, return values, scope, lambdas, recursion, and higher-order functions." },
  { letter: "G", const: "PART_G", title: "Intermediate Python", tagline: "Modules, files, errors, and the modern-Python toolkit", description: "Modules, packages, file handling, exception handling, comprehensions, iterators, generators, and decorators." },
  { letter: "H", const: "PART_H", title: "Object-Oriented Programming", tagline: "Modeling the world with classes and objects", description: "Classes, objects, constructors, attributes, methods, encapsulation, inheritance, polymorphism, and abstraction." },
  { letter: "I", const: "PART_I", title: "Advanced Python", tagline: "Type hints, async, testing, performance, and packaging", description: "Type hints, dataclasses, context managers, functional programming, concurrency, async, testing, debugging, performance, and packaging." },
  { letter: "J", const: "PART_J", title: "Python for Data Science", tagline: "Your first real data workflow", description: "Numerical operations, CSV and JSON, APIs, Jupyter, and data processing — where everything you learned becomes real data work." },
];

for (const p of PARTS) {
  const stub = `/**
 * PART ${p.letter} — ${p.title.toUpperCase()}
 *
 * STUB — to be replaced with the complete authored part.
 */
import type { Part } from "@/lib/course/types";

export const ${p.const}: Part = {
  letter: "${p.letter}",
  title: "${p.title}",
  tagline: "${p.tagline}",
  description: "${p.description}",
  lessons: [],
  exercises: [],
  assessment: [],
  project: { title: "", brief: "", requirements: [], steps: [], starter: "", concepts: [] },
};
`;
  writeFileSync(`src/content/python/part-${p.letter.toLowerCase()}.ts`, stub, "utf8");
}

// Update index.ts to import all parts.
let index = readFileSync("src/content/python/index.ts", "utf8");
const imports = PARTS.map((p) => `import { ${p.const} } from "./part-${p.letter.toLowerCase()}";`).join("\n");
const partList = PARTS.map((p) => p.const).join(", ");
index = index.replace(
  /import \{ PART_A \} from "\.\/part-a";[\s\S]*?parts: \[PART_A\],/,
  `import { PART_A } from "./part-a";\n${imports}\n\n  parts: [PART_A, ${partList}],`
);
writeFileSync("src/content/python/index.ts", index, "utf8");
console.log("Stubs written and index wired for:", PARTS.map((p) => p.letter).join(", "));
