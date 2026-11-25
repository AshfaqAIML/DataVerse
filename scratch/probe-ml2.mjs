import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errs = [];
page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 140)); });
await page.goto(`${BASE}/#/numpy/lesson/h-03`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(3000);
const t = await page.locator("body").innerText();
console.log("h-03 checks:");
for (const s of ["Fitting the best line the professional way", "normal equations", "Least squares, live", "functionDoc", "np.linalg.lstsq", "Over-determined"]) {
  console.log(`  "${s}": ${t.includes(s)}`);
}
// scroll to bottom to force any lazy content
await page.mouse.wheel(0, 4000);
await page.waitForTimeout(1000);
const t2 = await page.locator("body").innerText();
console.log("after scroll — Least squares, live:", t2.includes("Least squares, live"));
console.log("h-03 console errors:", errs.length, errs.slice(0, 3));

// stats lesson embed check
await page.goto(`${BASE}/#/stats/lesson/sd-09`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(3000);
const errs2 = [];
const page2 = await context.newPage();
page2.on("console", (m) => { if (m.type() === "error") errs2.push(m.text().slice(0, 140)); });
await page2.goto(`${BASE}/#/stats/lesson/sd-09`, { waitUntil: "domcontentloaded" });
await page2.waitForTimeout(3500);
const st = await page2.locator("body").innerText();
console.log("sd-09 has residual demo:", st.includes("regression's confession"));
console.log("sd-09 svg count:", await page2.locator("svg[role=img]").count());
console.log("sd-09 console errors:", errs2.length, errs2.slice(0, 3));
await browser.close();
