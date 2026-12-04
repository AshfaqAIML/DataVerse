const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForFunction(() => /published lessons/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await page.waitForTimeout(3000);
  const text = ((await page.textContent("body")) || "").replace(/\s+/g, " ");
  for (const s of ["Testing and Professional Workflows", "Reusable Plotting Functions", "The Capstone: Publication Day", "Not yet published", "not yet published"]) {
    const i = text.indexOf(s);
    console.log(s, "->", i >= 0 ? text.slice(Math.max(0, i - 60), i + 80) : "ABSENT");
  }
  await browser.close();
})();
