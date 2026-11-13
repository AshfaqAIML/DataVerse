/** Smoke test: yaml parser vs the real config files + compile/validate on the current tree. */
import { readFileSync } from "node:fs";
import { parseYaml, YamlParseError } from "../src/lib/content/yaml";
import { compileContent } from "../src/lib/content/compile";
import { validateLessonsIn, reportOf } from "../src/lib/content/rules";
import { loadLifecycleConfig } from "../src/lib/content/lifecycle";

const root = "/home/z/my-project/content";

for (const f of ["manifest.yaml", "glossary/core.yaml", "review/lifecycle.yaml"]) {
  try {
    const v = parseYaml(readFileSync(`${root}/${f}`, "utf8"));
    console.log(`OK  ${f} -> keys:`, v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).join(",") : typeof v);
  } catch (e) {
    if (e instanceof YamlParseError) console.log(`FAIL ${f}: line ${e.line}: ${e.message}`);
    else throw e;
  }
}

const cfg = loadLifecycleConfig(root);
console.log("lifecycle states:", cfg?.states.join("->"));
console.log("pedagogy checklist items:", cfg?.checklists.pedagogy.length);

const bundle = compileContent(root);
console.log("lessons compiled:", bundle.lessons.length);
console.log("load findings:", bundle.findings.length, bundle.findings.map((f) => f.rule).join(","));
console.log("coverage rows:", bundle.coverage.length);

const findings = validateLessonsIn(bundle, { verify: null });
const report = reportOf(findings, bundle);
console.log("validation:", report.ok ? "PASS" : "FAIL", `errors=${report.errorCount} warnings=${report.warningCount}`);
for (const f of findings) console.log(`  [${f.severity}] ${f.rule} ${f.path}: ${f.message}`);
