/**
 * Round 29 browser-engine harness — runs every Part Q exercisable item
 * (12 exercise solutions, 13 plotDoc card examples, plotDemos, project
 * solution) in the REAL Pyodide engine via public/workers/pyodide-runner.js,
 * and compares stdout to the venv-verified expected outputs using the
 * playground's own normalization (per-line trimEnd + overall trim).
 */
const path = require("path");
const fs = require("node:fs");
const ROOT = path.join(__dirname, "..", "..");

const posted = [];
globalThis.self = globalThis;
globalThis.importScripts = (src) => {
  const pyodidePath = path.join(ROOT, "public", src.replace(/^\//, ""));
  const mod = require(pyodidePath);
  const real = mod.loadPyodide;
  globalThis.loadPyodide = (opts) =>
    real({ ...opts, indexURL: path.join(ROOT, "public", "vendor", "pyodide") + path.sep });
};
globalThis.postMessage = (msg) => posted.push(msg);
require(path.join(ROOT, "public", "workers", "pyodide-runner.js"));

const waitFor = (id) =>
  new Promise((resolve) => {
    const t = setInterval(() => {
      const m = posted.find((p) => p.id === id);
      if (m) { clearInterval(t); resolve(m); }
    }, 50);
  });

let seq = 0;
async function run(code) {
  const id = "h" + ++seq;
  self.onmessage({ data: { id, code, packages: ["matplotlib"] } });
  return waitFor(id);
}

function normalize(s) {
  return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trim();
}

async function main() {
  const items = JSON.parse(fs.readFileSync(path.join(__dirname, "part-q-content.json"), "utf8"));
  let pass = 0, fail = 0, noexp = 0;
  const failures = [];
  for (const item of items) {
    const r = await run(item.code);
    const actual = normalize(r.stdout ?? "");
    if (r.error) {
      fail++;
      failures.push({ id: item.id, why: "ERROR", detail: r.error.slice(-300) });
      console.log(`FAIL ${item.id} — engine error`);
      continue;
    }
    if (!item.expected) {
      noexp++;
      console.log(`RAN  ${item.id} — clean (no expected output to compare)`);
      continue;
    }
    const expected = normalize(item.expected);
    if (actual === expected) {
      pass++;
      console.log(`PASS ${item.id}`);
    } else {
      fail++;
      failures.push({ id: item.id, why: "MISMATCH", expected, actual });
      console.log(`FAIL ${item.id} — output mismatch`);
      console.log("  expected:", JSON.stringify(expected).slice(0, 200));
      console.log("  actual  :", JSON.stringify(actual).slice(0, 200));
    }
  }
  console.log(`\nBROWSER ENGINE RESULT: ${pass} pass, ${fail} fail, ${noexp} ran-clean-no-expected, of ${items.length}`);
  if (failures.length) {
    console.log("FAILURES:", JSON.stringify(failures.map((f) => f.id), null, 1));
  }
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
