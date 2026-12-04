const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // A: WITHOUT running the demo: mp-75 -> exam
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(3000);
  let body = await page.textContent("body");
  console.log("A (no demo) exam title:", /Matplotlib Final/.test(body || "") ? "RENDERED" : "NOT RENDERED");
  const groups = await page.locator('[aria-label^="Answer options for question"]').count();
  console.log("A question groups:", groups);

  // B: same navigation but from mp-74 (no engine ever started on this page)
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-74", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(3000);
  body = await page.textContent("body");
  console.log("B (from mp-74) exam title:", /Matplotlib Final/.test(body || "") ? "RENDERED" : "NOT RENDERED");

  // C: what does the broken state actually show? back to mp-75, run demo, goto exam, dump
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator("button", { hasText: "Run this figure" }).first().click();
  await page.waitForFunction(
    () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
    null, { timeout: 150000 },
  );
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(4000);
  body = await page.textContent("body");
  const snippet = (body || "").replace(/\s+/g, " ").slice(0, 400);
  console.log("C body snippet after demo->exam:", snippet);
  console.log("C still shows mp-75 content:", /Building the Analysis Dashboard/.test(body || "") ? "yes" : "no");
  console.log("C shows home content:", /The curriculum/.test(body || "") ? "yes" : "no");
  console.log("C body length:", (body || "").length);
  console.log("pageerrors:", errors.length ? errors.slice(0, 3).join(" | ").slice(0, 400) : "none");
  await page.screenshot({ path: "/tmp/render/mp-r-probe3.png" });
  await browser.close();
})();
