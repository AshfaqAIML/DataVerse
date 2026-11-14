/**
 * Syntax check for course part files — prints the first transpile error with
 * context lines so it can be fixed quickly.
 * Usage: bun scripts/check-syntax.ts [partLetter...]
 */
const files: Array<[string, string]> = [
  ["A", "src/content/python/part-a.ts"],
  ["B", "src/content/python/part-b.ts"],
  ["C", "src/content/python/part-c.ts"],
  ["D", "src/content/python/part-d.ts"],
  ["E", "src/content/python/part-e.ts"],
  ["F", "src/content/python/part-f.ts"],
  ["G", "src/content/python/part-g.ts"],
  ["H", "src/content/python/part-h.ts"],
  ["I", "src/content/python/part-i.ts"],
  ["J", "src/content/python/part-j.ts"],
];
const wanted = process.argv.slice(2).map((s) => s.toUpperCase());
let bad = 0;
for (const [letter, path] of files) {
  if (wanted.length && !wanted.includes(letter)) continue;
  const src = await Bun.file(path).text();
  try {
    new Bun.Transpiler({ loader: "ts" }).transformSync(src);
    console.log(`${letter}: OK`);
  } catch (e) {
    bad++;
    const err = e as { position?: number; message?: string; line?: number; col?: number };
    console.log(`\n${letter}: SYNTAX ERROR`);
    console.dir(e, { depth: 4 });
    if (err.position !== undefined) {
      const before = src.slice(0, err.position).split("\n");
      const line = before.length;
      const col = (before[before.length - 1]?.length ?? 0) + 1;
      console.log(`  at ${path}:${line}:${col}`);
      const lines = src.split("\n");
      for (let i = Math.max(0, line - 4); i < Math.min(lines.length, line + 3); i++) {
        console.log(`${String(i + 1).padStart(5)}${i + 1 === line ? " >" : "  "}${lines[i]}`);
      }
    }
  }
}
process.exit(bad ? 1 : 0);
