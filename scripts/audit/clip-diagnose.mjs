#!/usr/bin/env node
/**
 * clip-diagnose.mjs — for the sweep-flagged surfaces, report the exact svg
 * containers whose <text> labels render beyond the viewport: container
 * classes, svg width vs viewport, and which demo/chart section it is in.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const CASES = [
  ["graphlab", "#/graphlab", 390],
  ["mathlab", "#/mathlab", 390],
  ["roadmap", "#/roadmap", 390],
  ["mllab-sup", "#/mllab/supervised/linear-regression", 390],
  ["mllab-unsup", "#/mllab/unsupervised/kmeans", 390],
  ["mllab-eval", "#/mllab/evaluation/roc", 390],
  ["mllab-deep", "#/mllab/deep/backprop", 390],
  ["libviz-plt", "#/libviz/plotting/plotting-distributions", 390],
  ["cl-lesson", "#/classical/lesson/a-01", 390],
  ["graphlab-tablet", "#/graphlab", 834],
];

const browser = await chromium.launch();
for (const [name, hash, w] of CASES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const out = await page.evaluate(() => {
    const vw = window.innerWidth;
    const rows = [];
    for (const t of document.querySelectorAll("svg text")) {
      const r = t.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > vw + 1 || r.left < -1) {
        const svg = t.closest("svg");
        const sr = svg?.getBoundingClientRect();
        // nearest section heading for context
        let sec = t.closest("section, article, [id^='gk-'], [id^='mk-'], [id^='bench-'], div");
        let heading = sec?.querySelector("h1, h2, h3, h4")?.textContent?.slice(0, 40) ?? "?";
        rows.push({
          label: t.textContent?.slice(0, 22),
          over: Math.round(Math.max(r.right - vw, -1 - r.left)),
          svgW: Math.round(sr?.width ?? 0),
          svgL: Math.round(sr?.left ?? 0),
          svgCls: svg?.getAttribute("class")?.slice(0, 50),
          svgViewBox: svg?.getAttribute("viewBox") ?? "",
          section: heading,
        });
      }
    }
    // group by section+svgCls
    const groups = {};
    for (const r of rows) {
      const k = `${r.section} | svgW=${r.svgW} L=${r.svgL} vb=${r.svgViewBox}`;
      groups[k] ??= { n: 0, labels: new Set(), cls: r.svgCls };
      groups[k].n++;
      groups[k].labels.add(r.label);
    }
    return Object.entries(groups).map(([k, v]) => ({ key: k, n: v.n, labels: [...v.labels].slice(0, 8), cls: v.cls }));
  });
  console.log(`\n### ${name} @${w}px`);
  out.forEach((g) => console.log(`  [${g.n} labels] ${g.key}\n     cls="${g.cls}" labels=${JSON.stringify(g.labels)}`));
  await ctx.close();
}
await browser.close();
