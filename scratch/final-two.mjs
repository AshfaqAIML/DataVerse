import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();

// 1. screenshot the previously-clipped code panel (pandas groupby, fullPage)
await page.goto(`${BASE}/#/libviz/pandas/pandas-groupby`, { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: /run real Python/i }).first().waitFor({ timeout: 15000 });
await page.waitForTimeout(600);
await page.screenshot({ path: "scratch/libviz-pd-wrapped.png", fullPage: true });

// 2. deep-link race stress: 30 fresh loads across various deep routes
const routes = [
  "#/libviz/numpy/numpy-slicing", "#/libviz/pandas/pandas-aggregations",
  "#/libviz/sklearn/sklearn-pca", "#/subject/numpy", "#/lab/python",
];
let stuck = 0;
for (let i = 0; i < 30; i++) {
  const r = routes[i % routes.length];
  const p = await context.newPage();
  await p.goto(`${BASE}/${r}`, { waitUntil: "domcontentloaded" });
  const marker = r.includes("numpy-slicing") ? "Slicing" : r.includes("aggregations") ? "Aggregations" : r.includes("pca") ? "PCA" : r.includes("subject") ? "NumPy" : "Python";
  // must leave the home hero within 8s (home says "THE DATA-SCIENCE INSTITUTION")
  const gone = await p.waitForFunction(
    () => !document.body.innerText.includes("From first principles\nto data scientist."),
    { timeout: 8000, pollInterval: 200 },
  ).then(() => true).catch(() => false);
  if (!gone) stuck++;
  await p.close();
}
console.log(`deep-link boot stress: ${30 - stuck}/30 left the home hero within 8s, ${stuck} stuck`);
await browser.close();
process.exit(stuck ? 1 : 0);
