#!/usr/bin/env node
/**
 * viz-static-audit.mjs — static audit of the DataVerse visualization layer.
 *
 *  1. Chart inventory: every <svg ...> in src/components, labeled or not.
 *  2. A11y: role="img" + aria-label/<title> coverage; interactive SVG
 *     elements (pointer handlers) that need tabindex + keyboard handlers.
 *  3. Duplication: normalized 8-line sliding windows across the viz
 *     families; windows shared between files in DIFFERENT families that
 *     are not the shared token/util layer = consolidation candidates.
 *  4. Palette discipline: raw hex series colors outside tokens.ts.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = "/home/z/my-project";
const COMP = join(ROOT, "src/components");

const families = [
  "academy", "bik", "classicalai", "dashboard", "dataviz", "graphkit",
  "libviz", "math", "mathkit", "mlviz", "stats", "viz",
];

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".tsx")) out.push(p);
  }
  return out;
}

const files = [];
for (const f of families) files.push(...walk(join(COMP, f)));

// ---------- 1. chart inventory + a11y ----------
let svgTotal = 0, svgRole = 0, svgLabel = 0, svgTitle = 0, svgsSansA11y = [];
const interactiveNoKeyboard = [];
const filesStats = [];

for (const f of files) {
  const src = readFileSync(f, "utf8");
  const svgs = src.match(/<svg[\s\S]{0,220}?>/g) ?? [];
  let labeled = 0, roles = 0, titled = 0;
  for (const tag of svgs) {
    svgTotal++;
    if (/role="img"/.test(tag)) { svgRole++; roles++; }
    if (/aria-label=/.test(tag)) { svgLabel++; labeled++; }
    if (/<title/.test(tag)) { svgTitle++; titled++; }
    if (!/aria-label=/.test(tag) && !/<title/.test(tag)) {
      svgsSansA11y.push(`${relative(COMP, f)} :: ${tag.slice(0, 80).replace(/\s+/g, " ")}`);
    }
  }
  // interactive svg w/o keyboard access: onPointerDown etc. on svg-ish tags
  if (/on(PointerDown|Mouse(Move|Down))/.test(src) && !/onKeyDown/.test(src) && !/tabIndex/.test(src) && svgs.length) {
    interactiveNoKeyboard.push(relative(COMP, f));
  }
  filesStats.push({ file: relative(COMP, f), svgs: svgs.length, roles, labeled });
}

// ---------- 3. duplication: normalized windows ----------
const SHARED_OK = new Set([
  "graphkit/tokens.ts", "libviz/shared.tsx", "mlviz/shared.tsx",
  "classicalai/lab/framework.tsx", "graphkit/frame.tsx", "viz/core.tsx",
  "mathkit/controls.tsx", "mathkit/mathtex.tsx", "graphkit/registry.tsx",
]);
function famOf(rel) { return rel.split("/")[0]; }
function normalize(line) {
  return line
    .replace(/import[^\n]*/g, "")
    .replace(/className="[^"]*"/g, 'className="C"')
    .replace(/aria-label=\{?"[^"]*"\}?/g, "ariaLabel")
    .replace(/"[A-Za-z0-9:#._-]{2,}"/g, '"S"')
    .replace(/\b[a-zA-Z_]\w*\b/g, (w, i, s) => (["const","let","function","return","if","else","for","of","in","new","type","export","true","false","null","undefined","Math","d","i","x","y"].includes(w) ? w : "v"))
    .trim();
}
const windowMap = new Map(); // hash -> Set of "fam/file"
for (const f of files) {
  const rel = relative(COMP, f);
  if (SHARED_OK.has(rel)) continue;
  const lines = readFileSync(f, "utf8").split("\n").map(normalize).filter(Boolean);
  for (let i = 0; i + 8 <= lines.length; i++) {
    const h = lines.slice(i, i + 8).join("\u0001");
    if (h.length < 120) continue; // skip trivial windows
    if (!windowMap.has(h)) windowMap.set(h, new Set());
    windowMap.get(h).add(`${famOf(rel)}::${rel}`);
  }
}
const crossFamily = [];
for (const [h, where] of windowMap) {
  const fams = new Set([...where].map((w) => w.split("::")[1].split("/")[0]));
  if (where.size > 1 && fams.size > 1) crossFamily.push({ where: [...where], h });
}
// collapse overlapping windows per file-pair
const pairCount = new Map();
for (const c of crossFamily) {
  const arr = [...c.where];
  for (let a = 0; a < arr.length; a++)
    for (let b = a + 1; b < arr.length; b++) {
      const key = `${arr[a]} <=> ${arr[b]}`;
      pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
    }
}
const dupPairs = [...pairCount.entries()].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);

// ---------- 4. raw hex outside tokens ----------
const rawHex = [];
for (const f of files) {
  const rel = relative(COMP, f);
  if (rel.endsWith("tokens.ts") || famOf(rel) === "ui") continue;
  const src = readFileSync(f, "utf8");
  const hexes = src.match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
  const uniq = [...new Set(hexes)];
  if (uniq.length > 6) rawHex.push({ file: rel, count: uniq.length, sample: uniq.slice(0, 8) });
}

// ---------- report ----------
const byFamily = {};
for (const s of filesStats) {
  const fam = s.file.split("/")[0];
  byFamily[fam] ??= { files: 0, svgs: 0, labeled: 0 };
  byFamily[fam].files++;
  byFamily[fam].svgs += s.svgs;
  byFamily[fam].labeled += s.labeled;
}
console.log("== SVG chart inventory by family ==");
for (const [fam, s] of Object.entries(byFamily).sort((a, b) => b[1].svgs - a[1].svgs))
  console.log(`${fam.padEnd(12)} files=${String(s.files).padStart(3)}  svgs=${String(s.svgs).padStart(4)}  aria-labeled=${String(s.labeled).padStart(4)}`);
console.log(`\nTOTAL svgs=${svgTotal}  role="img"=${svgRole}  aria-label=${svgLabel}  <title>=${svgTitle}`);
console.log(`\nSVGs missing any label (${svgsSansA11y.length}):`);
svgsSansA11y.slice(0, 40).forEach((s) => console.log("  " + s));
console.log(`\nFiles with pointer-interaction but no tabIndex/onKeyDown (${interactiveNoKeyboard.length}):`);
interactiveNoKeyboard.forEach((s) => console.log("  " + s));
console.log(`\n== Cross-family duplicated windows (top 12) ==`);
dupPairs.slice(0, 12).forEach(([p, n]) => console.log(`  ${n} windows  ${p}`));
console.log(`\n== Files with >6 unique raw hex colors (palette discipline) ==`);
rawHex.sort((a, b) => b.count - a.count).slice(0, 12).forEach((r) => console.log(`  ${r.count} ${r.file} e.g. ${r.sample.join(",")}`));
