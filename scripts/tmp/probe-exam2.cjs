const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text().slice(0, 200));
  });

  // replicate the QA path: home -> mpl home -> mp-75 -> run demo -> exam
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2000);
  const runBtn = page.locator("button", { hasText: "Run this figure" }).first();
  if (await runBtn.count()) {
    await runBtn.click();
    try {
      await page.waitForFunction(
        () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
        null, { timeout: 120000 },
      );
      console.log("demo ran: yes");
    } catch { console.log("demo ran: no"); }
  }
  await page.waitForTimeout(2000);
  console.log("URL before exam goto:", page.url());

  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(4000);
  console.log("URL after exam goto:", page.url());
  const body = await page.textContent("body");
  console.log("has 'Matplotlib Final':", /Matplotlib Final/.test(body || ""));
  console.log("has 'Submit final exam':", /Submit final exam/.test(body || ""));
  const groups = await page.locator('[aria-label^="Answer options for question"]').count();
  console.log("question groups:", groups);
  console.log("ERRORS:", errors.length ? errors.join(" | ").slice(0, 800) : "none");
  await page.screenshot({ path: "/tmp/render/mp-r-probe2-exam.png" });
  await browser.close();
})();
