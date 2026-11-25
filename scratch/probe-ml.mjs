import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
// 1. which page produces the path error?
for (const hash of ["", "#/mllab", "#/mllab/supervised/polynomial-regression", "#/mllab/evaluation/roc", "#/mllab/deep/epochs", "#/mllab/deep/loss-curves", "#/mllab/unsupervised/kmeans"]) {
  const page = await context.newPage();
  const errs = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 120)); });
  await page.goto(`${BASE}/${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  console.log(`${hash || "(home)"}: ${errs.length} errors`, errs.slice(0, 2));
  await page.close();
}
// 2. numpy lesson route format
const page = await context.newPage();
for (const h of ["#/numpy/lesson/h-03", "#/numpy/part/h", "#/numpy"]) {
  await page.goto(`${BASE}/${h}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);
  const t = await page.locator("body").innerText();
  console.log(`${h}: has "Least squares, live"? ${t.includes("Least squares, live")} :: has "Solving Systems"? ${t.includes("Solving Systems")}`);
}
await browser.close();
