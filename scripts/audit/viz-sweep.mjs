#!/usr/bin/env node
/**
 * viz-sweep.mjs — live visual audit sweep for DataVerse Academy.
 *
 * For every visualization surface: 4 viewports (desktop / laptop / tablet /
 * mobile) in dark theme + light recheck (desktop & mobile). Records
 * console/page errors, svg inventory, aria coverage, horizontal overflow
 * and clipped SVG labels. Saves a curated screenshot subset for VLM QA.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = "http://localhost:3000";
const BASE_IP = "http://127.0.0.1:3000"; // node fetch: avoid ::1 ECONNREFUSED
const ONLY = process.env.MODE ?? "all";
const OUT = "/home/z/my-project/scratch/viz-audit2";
mkdirSync(OUT, { recursive: true });

const VPS = {
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 800 },
  tablet: { width: 834, height: 1112 },
  mobile: { width: 390, height: 844 },
};

const ROUTES = [
  ["home", "#/"],
  ["explore", "#/explore"],
  ["roadmap", "#/roadmap"],
  ["graphlab", "#/graphlab"],
  ["mathlab", "#/mathlab"],
  ["insights", "#/insights"],
  ["libviz-hub", "#/libviz"],
  ["libviz-numpy", "#/libviz/numpy/numpy-arrays-2d"],
  ["libviz-pandas", "#/libviz/pandas/pandas-groupby"],
  ["libviz-plt", "#/libviz/plotting/plotting-distributions"],
  ["libviz-sk", "#/libviz/sklearn/sklearn-regression"],
  ["mllab-hub", "#/mllab"],
  ["mllab-sup", "#/mllab/supervised/linear-regression"],
  ["mllab-unsup", "#/mllab/unsupervised/kmeans"],
  ["mllab-eval", "#/mllab/evaluation/roc"],
  ["mllab-deep", "#/mllab/deep/backprop"],
  ["cl-search", "#/classical/lab/search"],
  ["cl-heuristic", "#/classical/lab/heuristic"],
  ["cl-gametree", "#/classical/lab/gametree"],
  ["cl-csp", "#/classical/lab/csp"],
  ["cl-logic", "#/classical/lab/logic"],
  ["cl-knowledge", "#/classical/lab/knowledge"],
  ["cl-expert", "#/classical/lab/expert"],
  ["cl-planning", "#/classical/lab/planning"],
  ["cl-bayes", "#/classical/lab/bayes"],
  ["cl-fuzzy", "#/classical/lab/fuzzy"],
  ["cl-lesson", "#/classical/lesson/a-01"],
  ["math-lesson", "#/math/lesson/a-03"],
  ["stats-lesson", "#/stats/lesson/a-02"],
  ["viz-home", "#/viz"],
  ["lab-python", "#/lab/python"],
  ["lab-sql", "#/lab/sql"],
  ["lab-numpy", "#/lab/numpy"],
  ["lab-pandas", "#/lab/pandas"],
  ["lab-stats", "#/lab/statistics"],
  ["lab-dataviz", "#/lab/dataviz"],
  ["lab-ml", "#/lab/ml"],
  ["playground", "#/playground"],
];

const AUTHED = [["dashboard", "#/dashboard"]];

const SHOT_DESKTOP = new Set([
  "home", "roadmap", "graphlab", "mathlab", "insights", "mllab-hub",
  "mllab-sup", "mllab-deep", "cl-search", "cl-gametree", "cl-csp",
  "cl-knowledge", "cl-bayes", "libviz-pandas", "dashboard", "math-lesson",
]);
const SHOT_MOBILE = new Set([
  "home", "graphlab", "insights", "cl-search", "mllab-deep", "roadmap",
  "cl-knowledge", "dashboard", "mathlab",
]);

async function measure(page) {
  return page.evaluate(() => {
    const svgs = [...document.querySelectorAll("svg")];
    const labeled = svgs.filter((s) => s.getAttribute("aria-label") || s.querySelector("title") || s.getAttribute("role") === "img" && s.getAttribute("aria-label"));
    const roleImg = svgs.filter((s) => s.getAttribute("role") === "img");
    const clipped = [];
    for (const t of document.querySelectorAll("svg text")) {
      const r = t.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > window.innerWidth + 1 || r.left < -1) clipped.push(t.textContent?.slice(0, 30));
    }
    const doc = document.documentElement;
    const hOver = doc.scrollWidth - doc.clientWidth;
    // tiny text check (< 8px rendered)
    const tiny = [...document.querySelectorAll("svg text")].filter((t) => {
      const r = t.getBoundingClientRect();
      return r.height > 0 && r.height < 7.5;
    }).length;
    return {
      svg: svgs.length,
      labeled: labeled.length,
      roleImg: roleImg.length,
      clippedLabels: [...new Set(clipped)].slice(0, 6),
      clippedCount: clipped.length,
      hOverflow: hOver,
      tinyText: tiny,
      h1: document.querySelector("h1")?.textContent?.slice(0, 60) ?? null,
    };
  });
}

const browser = await chromium.launch();
const results = [];
const consoleLog = [];

async function runRoute(name, hash, vpName, theme, login, shot) {
  const ctx = await browser.newContext({
    viewport: VPS[vpName],
    colorScheme: theme,
    deviceScaleFactor: 1,
  });
  if (login) {
    const r = await ctx.request.post(`${BASE_IP}/api/auth/login`, {
      data: { email: "student@dataverse.academy", password: "Student123!" },
      headers: { "Content-Type": "application/json" },
    });
    if (r.status() !== 200) console.log(`LOGIN FAILED ${r.status()}`);
  }
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errs.push(`${m.type()}: ${m.text().slice(0, 110)}`);
  });
  page.on("pageerror", (e) => errs.push(`pageerror: ${String(e).slice(0, 110)}`));
  try {
    await page.goto(`${BASE}/${hash}`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(2600);
    const m = await measure(page);
    if (shot)
      await page.screenshot({ path: `${OUT}/${name}-${vpName}-${theme}.png`, fullPage: false });
    results.push({ name, vp: vpName, theme, ...m, errCount: errs.length, errs: [...new Set(errs)].slice(0, 3) });
    consoleLog.push(...errs.map((e) => `[${name}/${vpName}/${theme}] ${e}`));
  } catch (e) {
    results.push({ name, vp: vpName, theme, error: String(e).slice(0, 160), errCount: errs.length, errs: errs.slice(0, 3) });
  }
  await ctx.close();
  saveIncremental();
}

function saveIncremental() {
  try {
    writeFileSync(`${OUT}/sweep.json`, JSON.stringify(results, null, 1));
    writeFileSync(`${OUT}/console.txt`, consoleLog.join("\n"));
  } catch {}
}

const jobs = [];
for (const [name, hash] of ROUTES) {
  for (const vp of Object.keys(VPS))
    jobs.push([name, hash, vp, "dark", false, SHOT_DESKTOP.has(name) && vp === "desktop" || SHOT_MOBILE.has(name) && vp === "mobile"]);
}
// light recheck: desktop + mobile
for (const [name, hash] of ROUTES) {
  for (const vp of ["desktop", "mobile"]) {
    if (vp === "desktop" || SHOT_MOBILE.has(name) || SHOT_DESKTOP.has(name))
      jobs.push([name, hash, vp, "light", false, SHOT_DESKTOP.has(name) && vp === "desktop" || SHOT_MOBILE.has(name) && vp === "mobile"]);
  }
}
for (const [name, hash] of AUTHED) {
  for (const vp of Object.keys(VPS))
    jobs.push([name, hash, vp, "dark", true, SHOT_DESKTOP.has(name) && (vp === "desktop") || SHOT_MOBILE.has(name) && vp === "mobile"]);
  jobs.push([name, hash, "desktop", "light", true, true]);
  jobs.push([name, hash, "mobile", "light", true, false]);
}

let done = 0;
for (const [n, h, vp, th, lg, sh] of jobs) {
  if (ONLY === "authed" && !lg) continue;
  if (ONLY === "pages" && lg) continue;
  await runRoute(n, h, vp, th, lg, sh);
  done++;
  if (done % 25 === 0) console.log(`... ${done}/${jobs.length}`);
}

await browser.close();
writeFileSync(`${OUT}/sweep.json`, JSON.stringify(results, null, 1));
writeFileSync(`${OUT}/console.txt`, consoleLog.join("\n"));

// summary
const bad = results.filter((r) => r.error || r.errCount > 0 || (r.hOverflow ?? 0) > 1 || (r.clippedCount ?? 0) > 0);
console.log(`\n=== SWEEP: ${results.length} page-loads, ${bad.length} flagged ===`);
for (const r of bad) {
  const bits = [];
  if (r.error) bits.push("ERROR " + r.error.slice(0, 60));
  if (r.errCount) bits.push(`console:${r.errCount}`);
  if ((r.hOverflow ?? 0) > 1) bits.push(`hOverflow:${r.hOverflow}px`);
  if ((r.clippedCount ?? 0) > 0) bits.push(`clipped:${r.clippedCount} ${JSON.stringify(r.clippedLabels)}`);
  if ((r.tinyText ?? 0) > 0) bits.push(`tinyText:${r.tinyText}`);
  console.log(`  ${r.name}/${r.vp}/${r.theme}: ${bits.join(" | ")}`);
}
console.log("\n=== console error/warning digest (unique) ===");
const uniq = [...new Set(consoleLog.map((l) => l.replace(/^\[[^\]]+\]\s*/, "")))].slice(0, 25);
uniq.forEach((u) => console.log("  " + u.slice(0, 160)));
const zeroSvg = results.filter((r) => (r.svg ?? 0) === 0 && !r.error);
console.log(`\n=== routes with ZERO svg: ${zeroSvg.length} ===`);
const byRoute = {};
for (const r of results) {
  byRoute[r.name] ??= { maxSvg: 0, minSvg: 99 };
  byRoute[r.name].maxSvg = Math.max(byRoute[r.name].maxSvg, r.svg ?? 0);
  byRoute[r.name].minSvg = Math.min(byRoute[r.name].minSvg, r.svg ?? 99);
}
for (const [n, s] of Object.entries(byRoute))
  console.log(`  ${n.padEnd(14)} svg ${s.minSvg === s.maxSvg ? s.maxSvg : `${s.minSvg}-${s.maxSvg}`}`);
