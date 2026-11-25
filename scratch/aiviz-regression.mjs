// regression: the classical course home, a lesson, the school page and other major routes still work
import { chromium } from "playwright";
const browser = await chromium.launch();
let bad = 0;
const routes = [
  ["#/classical", "Classical Artificial Intelligence"],
  ["#/classical/lesson/a-01", "lesson"],
  ["#/classical/part/B", "Part B"],
  ["#/school/classical-ai", "school"],
  ["#/", "DataVerse"],
  ["#/labs", "Laboratories"],
  ["#/mllab", "Machine Learning"],
  ["#/libviz", "Library"],
];
for (const [hash, marker] of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`http://localhost:3000/${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const found = await page.getByText(marker).count();
  const okR = found >= 1 && errors.length === 0;
  if (!okR) bad++;
  console.log(`${okR ? "✓" : "FAIL"} ${hash} (${marker} found=${found}, errors=${errors.length})`);
  await page.close();
}
await browser.close();
console.log(bad === 0 ? "regressions: none" : `regressions: ${bad}`);
process.exit(bad === 0 ? 0 : 1);
