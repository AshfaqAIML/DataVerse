const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 400)));
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) console.log("framenavigated:", f.url().slice(0, 80));
  });

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector('button:has-text("Run this figure")', { timeout: 90000 });
  await page.waitForTimeout(1000);
  await page.locator('button:has-text("Run this figure")').first().click();
  await page.waitForFunction(
    () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
    null, { timeout: 180000 },
  );
  console.log("demo finished; setting hash via evaluate");
  await page.evaluate(() => { window.location.hash = "#/matplotlib/exam"; });
  await page.waitForTimeout(5000);
  const state = await page.evaluate(() => {
    const t = document.body.textContent || "";
    return {
      hash: window.location.hash,
      hasExam: t.includes("Matplotlib Final"),
      qGroups: document.querySelectorAll('[aria-label^="Answer options for question"]').length,
    };
  });
  console.log("after evaluate-hash:", JSON.stringify(state));
  await browser.close();
})();
