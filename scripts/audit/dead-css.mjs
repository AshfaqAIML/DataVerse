// Find classes defined in globals.css but never referenced in src/.
import { readFileSync, readdirSync } from "fs";
import { join } from "path";

const css = readFileSync("src/app/globals.css", "utf8");
// collect custom classes (.foo) at rule starts; skip tokens/keyframes pseudo
const defined = new Set();
for (const m of css.matchAll(/(^|\n)\s*\.([a-z][a-z0-9-]+)\s*[,{:]/g)) defined.add(m[2]);
// also @apply targets and dv-* utility families
const files = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx|ts|jsx|js|mjs|md)$/.test(e.name) && !p.includes("node_modules")) files.push(p);
  }
})("src");
let corpus = "";
for (const f of files) corpus += readFileSync(f, "utf8");

const dead = [], used = [];
for (const c of defined) {
  if (corpus.includes(c)) used.push(c);
  else dead.push(c);
}
console.log("defined:", defined.size, "used:", used.length, "unreferenced:", dead.length);
console.log("unreferenced classes:", JSON.stringify(dead));
