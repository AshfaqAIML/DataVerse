import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const names = ["s07_ex1","s07_ex2","s07_prog","s07_e1","s07_e2","s07_e3","s08_ex1","s08_ex2","s08_prog","s08_e1","s08_e2","s08_e3","ws_final","ws_starter","s07_e3_starter","s08_e2_starter","s08_e3_starter"];
const out = {};
for (const n of names) {
  const code = readFileSync(`final/${n}.py`, "utf8");
  let stdout = "";
  try {
    stdout = execSync(`python3 final/${n}.py`, { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  } catch (e) {
    stdout = "CRASH: " + e.stderr;
  }
  out[n] = { code, output: stdout.replace(/\n$/, "") };
}
writeFileSync("snippets.json", JSON.stringify(out, null, 2));
console.log("wrote snippets.json for", Object.keys(out).length, "snippets");
